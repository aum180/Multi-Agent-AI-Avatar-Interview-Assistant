import React, { useEffect } from "react";
import * as faceMesh from "@mediapipe/face_mesh";
import * as cam from "@mediapipe/camera_utils";

const EyeTracking = ({ videoRef, onGazeAway }) => {
  useEffect(() => {
    let lastAway = Date.now();
    let camera;

    const faceMeshInstance = new faceMesh.FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMeshInstance.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMeshInstance.onResults((results) => {
      if (!results.multiFaceLandmarks.length) return;
      const landmarks = results.multiFaceLandmarks[0];

      // Rough check: if eyes not centered → candidate is looking away
      const noseTip = landmarks[1];
      if (noseTip.x < 0.3 || noseTip.x > 0.7) {
        if (Date.now() - lastAway > 3000) {
          onGazeAway();
          lastAway = Date.now();
        }
      }
    });

    if (videoRef.current) {
      camera = new cam.Camera(videoRef.current, {
        onFrame: async () => {
          await faceMeshInstance.send({ image: videoRef.current });
        },
        width: 640,
        height: 480,
      });
      camera.start();
    }

    return () => camera && camera.stop();
  }, [videoRef, onGazeAway]);

  return null;
};

export default EyeTracking;
