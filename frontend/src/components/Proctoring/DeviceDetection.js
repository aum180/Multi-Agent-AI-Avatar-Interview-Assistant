import React, { useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import * as cocossd from "@tensorflow-models/coco-ssd";

const DeviceDetection = ({ videoRef, onDeviceDetected }) => {
  useEffect(() => {
    let model;
    let interval;

    const loadModel = async () => {
      model = await cocossd.load();
      interval = setInterval(async () => {
        if (videoRef.current) {
          const predictions = await model.detect(videoRef.current);
          predictions.forEach((p) => {
            if (["cell phone", "laptop"].includes(p.class) && p.score > 0.6) {
              onDeviceDetected(p.class);
            }
          });
        }
      }, 3000);
    };

    loadModel();
    return () => clearInterval(interval);
  }, [videoRef, onDeviceDetected]);

  return null;
};

export default DeviceDetection;
