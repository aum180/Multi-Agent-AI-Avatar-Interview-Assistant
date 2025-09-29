import React, { useEffect } from "react";

const AudioMonitor = ({ onNoiseDetected }) => {
  useEffect(() => {
    let audioContext;
    let analyser;
    let dataArray;
    let interval;

    const startAudio = async () => {
      try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        source.connect(analyser);

        dataArray = new Uint8Array(analyser.frequencyBinCount);

        interval = setInterval(() => {
          analyser.getByteFrequencyData(dataArray);
          const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          if (avg > 50) { // threshold for loud background
            onNoiseDetected(avg);
          }
        }, 2000);
      } catch (err) {
        console.error("Audio monitoring error:", err);
      }
    };

    startAudio();
    return () => clearInterval(interval);
  }, [onNoiseDetected]);

  return null;
};

export default AudioMonitor;
