import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from "react";
import { postProctorEvent } from "services/api";
import config from "utils/proctoringConfig";

const DEFAULT_CHECK_INTERVAL = 1000; // ms

// Lazy imports (if available)
const loadFaceApi = async () => {
  try {
    const faceapi = await import("face-api.js");
    return faceapi;
  } catch (e) {
    console.warn("face-api.js not installed. Face detection will not work.", e);
    return null;
  }
};

const loadCoco = async () => {
  try {
    const tf = await import("@tensorflow/tfjs");
    const coco = await import("@tensorflow-models/coco-ssd");
    await tf.ready();
    return { tf, coco: coco.default };
  } catch (e) {
    console.warn("TensorFlow / coco-ssd not installed. Object detection will be disabled.", e);
    return null;
  }
};

const Proctoring = forwardRef(({ userId, interviewId, active = true, onModelsLoaded = () => {}, onEventResponse = () => {} }, ref) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const intervalRef = useRef(null);
  const missingFramesCounterRef = useRef(0);
  const lastSentAtRef = useRef({});
  const faceApiRef = useRef(null);
  const cocoRef = useRef(null);
  const [modelsReady, setModelsReady] = useState(false);

  // expose a stop method
  useImperativeHandle(ref, () => ({
    stop: stopAll,
  }));

  useEffect(() => {
    let mounted = true;
    (async () => {
      // Load models
      const faceapi = await loadFaceApi();
      if (faceapi) {
        try {
          const MODEL_URL = "/models";
          await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
          await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
          faceApiRef.current = faceapi;
        } catch (e) {
          console.warn("Failed to load face-api models from /models", e);
        }
      }

      const cocoBundle = await loadCoco();
      if (cocoBundle) {
        try {
          cocoRef.current = await cocoBundle.coco.load();
        } catch (e) {
          console.warn("Failed to load coco-ssd model", e);
        }
      }

      if (mounted) {
        setModelsReady(true);
        onModelsLoaded();
      }
    })();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (active) {
      startCameraAudio();
    } else {
      stopAll();
    }
    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const startCameraAudio = async () => {
    try {
      // request both audio and video
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play();
      }

      setupAudioProcessing(stream);
      // start periodic checks
      intervalRef.current = setInterval(runDetectionCycle, config.CHECK_INTERVAL_MS || DEFAULT_CHECK_INTERVAL);
    } catch (err) {
      console.error("Camera/Microphone access required for proctoring:", err);
      sendEvent("permission_denied", { message: err?.message });
    }
  };

  const setupAudioProcessing = (stream) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const analyser = audioContextRef.current.createAnalyser();
      analyser.fftSize = 2048;
      analyserRef.current = analyser;
      source.connect(analyser);
    } catch (e) {
      console.warn("Audio processing not available:", e);
    }
  };

  const throttledSend = async (type, metadata = {}) => {
    const now = Date.now();
    const last = lastSentAtRef.current[type] || 0;
    if (now - last < (config.EVENT_THROTTLE_MS || 5000)) {
      return;
    }
    lastSentAtRef.current[type] = now;

    const payload = {
      userId,
      interviewId,
      eventType: type,
      timestamp: new Date().toISOString(),
      metadata,
    };

    // Send to backend and return response
    try {
      const res = await postProctorEvent(payload);
      onEventResponse(res);
      return res;
    } catch (e) {
      console.warn("Failed to send proctor event", e);
      return null;
    }
  };

  const sendEvent = (type, metadata = {}) => {
    throttledSend(type, metadata);
  };

  const runDetectionCycle = async () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) {
      // no frame
      missingFramesCounterRef.current += 1;
      if (missingFramesCounterRef.current * (config.CHECK_INTERVAL_MS / 1000) >= config.MISSING_FACE_SECONDS) {
        sendEvent("no_face_detected", { duration_seconds: missingFramesCounterRef.current * (config.CHECK_INTERVAL_MS / 1000) });
        missingFramesCounterRef.current = 0;
      }
      return;
    }

    // face detection
    if (faceApiRef.current) {
      try {
        const detections = await faceApiRef.current.detectAllFaces(videoRef.current, new faceApiRef.current.TinyFaceDetectorOptions()).withFaceLandmarks();
        const faceCount = detections.length;

        if (faceCount === 0) {
          missingFramesCounterRef.current += 1;
          if (missingFramesCounterRef.current * (config.CHECK_INTERVAL_MS / 1000) >= config.MISSING_FACE_SECONDS) {
            sendEvent("no_face_detected", { duration_seconds: missingFramesCounterRef.current * (config.CHECK_INTERVAL_MS / 1000) });
            missingFramesCounterRef.current = 0;
          }
        } else {
          // reset missing counter
          if (missingFramesCounterRef.current > 0) {
            sendEvent("face_back", { count: faceCount });
          }
          missingFramesCounterRef.current = 0;
        }

        if (faceCount > 1) {
          sendEvent("multiple_faces", { count: faceCount });
        }

        if (faceCount === 1 && detections[0].landmarks) {
          // rough gaze/head-turn detection using nose/eyes relative positions
          const box = detections[0].detection.box;
          const landmarks = detections[0].landmarks;
          const nose = landmarks.getNose();
          const leftEye = landmarks.getLeftEye();
          const rightEye = landmarks.getRightEye();

          // compute simple head turn metric: nose x relative to box center
          const noseX = nose[0].x;
          const boxCenterX = box.x + box.width / 2;
          const offsetX = Math.abs(noseX - boxCenterX);
          const offsetRatio = offsetX / box.width; // normalized

          if (offsetRatio > config.GAZE_AWAY_RATIO) {
            // consider gaze away
            sendEvent("gaze_away", { offsetRatio: Number(offsetRatio.toFixed(3)) });
          }

          // check face size (too small -> far away)
          const area = box.width * box.height;
          const frameArea = videoRef.current.videoWidth * videoRef.current.videoHeight;
          const areaRatio = area / (frameArea || 1);
          if (areaRatio < config.MIN_FACE_AREA_RATIO) {
            sendEvent("face_too_small", { areaRatio: Number(areaRatio.toFixed(4)) });
          }
        }
      } catch (e) {
        console.warn("Face detection error:", e);
      }
    }

    // object detection (phone) via coco-ssd if available
    if (cocoRef.current) {
      try {
        // run detect on current frame (coco-ssd accepts image/video element directly)
        const predictions = await cocoRef.current.detect(videoRef.current);
        for (const p of predictions) {
          const label = (p.class || p.className || "").toLowerCase();
          if (label.includes("cell phone") || label.includes("phone") || label.includes("mobile")) {
            sendEvent("phone_detected", { score: p.score?.toFixed(3) || 0 });
            break;
          }
        }
      } catch (e) {
        console.warn("Object detection error:", e);
      }
    }

    // audio loudness detection
    if (analyserRef.current && audioContextRef.current) {
      try {
        const bufferLength = analyserRef.current.fftSize;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteTimeDomainData(dataArray);
        // compute RMS
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const v = (dataArray[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        if (rms > config.AUDIO_RMS_THRESHOLD) {
          sendEvent("audio_noise_loud", { rms: Number(rms.toFixed(3)) });
        }
      } catch (e) {
        console.warn("Audio analysis error:", e);
      }
    }
  };

  function stopAll() {
    // stop video & audio tracks, clear timers
    try {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (streamRef.current) {
        const tracks = streamRef.current.getTracks();
        tracks.forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioContextRef.current) {
        try {
          audioContextRef.current.close();
        } catch (e) {}
        audioContextRef.current = null;
      }
    } catch (e) {
      console.warn("Error stopping media", e);
    }
  }

  // clean up on unmount
  useEffect(() => {
    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="proctoring">
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
        <div className="proctor-badge">
          <div className="live-dot" />
          <div>Proctoring active</div>
        </div>
        <div className="small-muted">{modelsReady ? "Models loaded" : "Loading models..."}</div>
      </div>

      {/* Hidden video element used for processing */}
      <video ref={videoRef} className="proctor-video-preview" width="320" height="240" playsInline />

      {/* Expose some debug info for dev (optional) */}
      {/* <pre style={{fontSize:12}}>debug info</pre> */}
    </div>
  );
});

export default Proctoring;
