import { useState, useEffect, useRef } from "react";

const useSpeechRecognition = () => {
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef(""); // Ref to store the final text

  useEffect(() => {
    // Check if browser supports speech recognition
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      setError(
        "This browser does not support speech recognition. Please use Chrome."
      );
      return;
    }

    // Create SpeechRecognition instance
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();

    // Settings
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = "en-US"; // Set language to Korean

    // Event handler for results
    recognitionRef.current.onresult = (event) => {
      let interimTranscript = "";

      // Process results from the current recognition session
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          // Final results go into finalTranscript
          finalTranscriptRef.current += transcript + " ";
        } else {
          // Ongoing results go into interimTranscript
          interimTranscript += transcript;
        }
      }

      // Combine final text + ongoing text and display it
      setTranscript(finalTranscriptRef.current + interimTranscript);
    };

    recognitionRef.current.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setError(`Speech recognition error: ${event.error}`);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    // Cleanup when component unmounts
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const startListening = () => {
    setError(null);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error("Failed to start speech recognition:", error);
        setError("Could not start speech recognition.");
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const resetTranscript = () => {
    setTranscript("");
    finalTranscriptRef.current = ""; // Reset final text too
  };

  return {
    transcript,
    isListening,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
};

export default useSpeechRecognition;

/*

👉 So in short:
This is a custom React hook for speech recognition.

It uses the browser’s SpeechRecognition API (only works in Chrome/Edge).

Stores final text and interim (ongoing) text.

Provides functions:
  → startListening() – start recognition
  → stopListening() – stop recognition
  → resetTranscript() – clear transcript

Returns: transcript, listening state, error state, and control functions.

*/