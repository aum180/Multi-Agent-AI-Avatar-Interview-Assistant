import React, { useEffect } from "react";

const ScreenShareCheck = ({ onStopSharing }) => {
  useEffect(() => {
    let screenStream;

    const askShare = async () => {
      try {
        screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStream.getVideoTracks()[0].onended = () => {
          onStopSharing();
        };
      } catch (err) {
        console.error("Screen sharing not started:", err);
      }
    };

    askShare();
    return () => {
      if (screenStream) screenStream.getTracks().forEach((t) => t.stop());
    };
  }, [onStopSharing]);

  return null;
};

export default ScreenShareCheck;
