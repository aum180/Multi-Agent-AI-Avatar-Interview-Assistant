import React, { useState, useRef, useEffect } from "react";
import api from "services/api";
import useSpeechRecognition from "hooks/useSpeechRecognition";

const ResponseRecorder = ({
  userId,
  questionId,
  questionText,
  onRecordingComplete,
  mode,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(90); // 1 minute 30 seconds
  const textareaRef = useRef(null);
  const timerRef = useRef(null);

  // Use voice recognition hooks
  const {
    transcript,
    isListening,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError,
  } = useSpeechRecognition();

  // Start recording when component is mounted
  useEffect(() => {
    startRecording();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (mode === "speech" && isListening) {
        stopListening();
      }
    };
  }, []);

  // Reflecting the voice recognition results to textInput
  useEffect(() => {
    if (mode === "speech" && transcript) {
      setTextInput(transcript);
    }
  }, [transcript, mode]);

  // 
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  // timer effect
  useEffect(() => {
    if (speechError && mode === "speech") {
      setError(`음성 인식 오류: ${speechError}`);
    }
  }, [speechError, mode]);

  const startRecording = () => {
    try {
      setError(null);
      setIsRecording(true);

      if (mode === "text") {
        // Focus on text area
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.focus();
          }
        }, 100);
      } else if (mode === "speech") {
        // Start voice recognition
        resetTranscript();
        startListening();
      }
    } catch (error) {
      console.error("Error starting response:", error);
      setError("Unable to start responding.");
    }
  };

  const handleTextChange = (e) => {
    setTextInput(e.target.value);
  };

  const handleSubmit = async () => {
    if (!isRecording) return;

    try {
      // Stop if voice recognition is in progress
      if (mode === "speech" && isListening) {
        stopListening();
      }

      // Stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      // Save response
      await saveResponse();
      setIsRecording(false);

      // Notify parent component of completion
      onRecordingComplete(textInput);
    } catch (error) {
      console.error("Error submitting response:", error);
      setError("An error occurred while submitting your response.");
    }
  };

  const saveResponse = async () => {
    try {
      await api.post("/api/interviews/save-response", {
        userId,
        questionId,
        questionText,
        answerText: textInput,
      });
      console.log("The response was saved successfully.");
    } catch (error) {
      console.error("Error saving response:", error);
      setError("An error occurred while saving the response.");
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="response-recorder">
      <div className="timer">남은 시간: {formatTime(timeLeft)}</div>

      {mode === "text" ? (
        <div className="text-input-container">
          <textarea
            ref={textareaRef}
            value={textInput}
            onChange={handleTextChange}
            placeholder="Please enter your response here..."
            className="response-textarea"
          />
        </div>
      ) : (
        <div className="speech-input-container">
          <div className="transcript-display">
            {textInput || "What you said will be displayed here..."}
          </div>
          <div className="speech-status">
            {isListening
              ? "Recognizing voice..."
              : "Voice recognition has been paused"}
          </div>
          <button
            className={`btn ${isListening ? "btn-danger" : "btn-success"}`}
            onClick={() => {
              if (isListening) {
                stopListening();
              } else {
                startListening();
              }
            }}
          >
            {isListening ? "pause" : "continue"}
          </button>
        </div>
      )}

      <div className="button-container">
        <button className="btn btn-primary" onClick={handleSubmit}>
          Submit response
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default ResponseRecorder;

/*

👉 So in short:
This is a Response Recorder component for interview practice.
It supports two modes: text (typing in a textarea) or speech (using voice recognition).
It automatically starts recording when mounted and runs a 90-second timer.

While recording:
In text mode → focuses a textarea for typing.
In speech mode → captures and displays speech-to-text in real time.

When the timer ends or user clicks Submit, it:
Stops listening/timer.
Saves the response to the backend via an API (/api/interviews/save-response).
Notifies the parent component through onRecordingComplete().

It also shows the remaining time, error messages, and allows pausing/continuing voice recognition.

*/