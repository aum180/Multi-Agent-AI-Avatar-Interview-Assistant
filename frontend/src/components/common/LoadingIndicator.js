import React from "react";

const LoadingIndicator = ({ message = "Loading..." }) => {
  return (
    <div className="loading-indicator">
      <div className="spinner"></div>
      <p>{message}</p>
    </div>
  );
};

export default LoadingIndicator;

/*
👉 So in short:
This is a reusable loading spinner component.
If you use it like <LoadingIndicator /> → it shows a spinner with “Loading...”.
If you pass a custom message like <LoadingIndicator message="Please wait..." /> → it shows that instead.

*/
