import React, { useEffect, useState } from "react";

const PreInterviewCheck = ({ onReady }) => {
  const [videoReady, setVideoReady] = useState(false);
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    const checkMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        const videoTrack = stream.getVideoTracks().length > 0;
        const audioTrack = stream.getAudioTracks().length > 0;

        setVideoReady(videoTrack);
        setAudioReady(audioTrack);

        if (videoTrack && audioTrack) {
          onReady(true);
        }
      } catch (err) {
        console.error("Media permission denied:", err);
        onReady(false);
      }
    };

    checkMedia();
  }, [onReady]);

  return (
    <div className="consent-modal-backdrop">
      <div className="consent-modal">
        <h3>Pre-Interview Check</h3>
        <p>Please ensure your <b>camera</b> and <b>microphone</b> are enabled before proceeding.</p>
        <ul>
          <li style={{ color: videoReady ? "green" : "red" }}>
            Camera: {videoReady ? "✅ Detected" : "❌ Not Detected"}
          </li>
          <li style={{ color: audioReady ? "green" : "red" }}>
            Microphone: {audioReady ? "✅ Detected" : "❌ Not Detected"}
          </li>
        </ul>
        {videoReady && audioReady ? (
          <button onClick={() => onReady(true)}>Start Interview</button>
        ) : (
          <button disabled>Waiting for Camera & Mic...</button>
        )}
      </div>
    </div>
  );
};

export default PreInterviewCheck;
