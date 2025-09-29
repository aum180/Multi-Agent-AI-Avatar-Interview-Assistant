import React, { useEffect, useRef, useState } from "react";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";

const AvatarComponent = ({ question, onQuestionComplete }) => {
  const videoRef = useRef(null);
  const audioRef = useRef(null); // Add audio elements
  const peerConnectionRef = useRef(null);
  const avatarSynthesizerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Initialize avatar when component is mounted
    initializeAvatar();
    // Clean up when unmounting
    return () => {
      if (avatarSynthesizerRef.current) avatarSynthesizerRef.current.close();
      if (peerConnectionRef.current) peerConnectionRef.current.close();
    };
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    // Set your avatar to speak whenever the question changes
    if (question && isReady && !isPlaying) {
      speakQuestion(question);
    }
    // eslint-disable-next-line
  }, [question, isReady]);

  const initializeAvatar = async () => {
    try {
      // Setting up Azure Speech service
      const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(
        process.env.REACT_APP_SPEECH_KEY,
        process.env.REACT_APP_SPEECH_REGION
      );
      speechConfig.speechSynthesisVoiceName = "en-US-JennyNeural";

      const avatarCharacter = "Meg";
      const avatarStyle = "business";
      const avatarBgColor = "#FFFFFFFF";

      // Creating an AvatarConfig object
      const avatarConfig = new SpeechSDK.AvatarConfig(
        avatarCharacter,
        avatarStyle,
        avatarBgColor
      );

      // Get ICE server information
      const response = await fetch(
        `https://${process.env.REACT_APP_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/avatar/relay/token/v1`,
        {
          headers: {
            "Ocp-Apim-Subscription-Key": process.env.REACT_APP_SPEECH_KEY,
          },
        }
      );
      if (!response.ok) {
        throw new Error(
          `Failed to retrieve ICE server information: status code ${response.status}`
        );
      }
      const iceData = await response.json();

      // ICE Server Information Processing
      let iceServersConfig = [];
      if (iceData.iceServers && Array.isArray(iceData.iceServers)) {
        iceServersConfig = iceData.iceServers;
      } else if (iceData.Urls) {
        iceServersConfig = [
          {
            urls: Array.isArray(iceData.Urls) ? iceData.Urls : [iceData.Urls],
            username: iceData.Username || "",
            credential: iceData.Password || "",
          },
        ];
      } else if (iceData.urls) {
        iceServersConfig = [
          {
            urls: Array.isArray(iceData.urls) ? iceData.urls : [iceData.urls],
            username: iceData.username || "",
            credential: iceData.credential || "",
          },
        ];
      } else {
        iceServersConfig = [
          {
            urls: ["turn:relay.communication.microsoft.com:3478"],
            username: "",
            credential: "",
          },
        ];
      }

      // Establishing a WebRTC peer connection
      peerConnectionRef.current = new RTCPeerConnection({
        iceServers: iceServersConfig,
      });

      // Add a transceiver
      peerConnectionRef.current.addTransceiver("video", {
        direction: "sendrecv",
      });
      peerConnectionRef.current.addTransceiver("audio", {
        direction: "sendrecv",
      });

      // Video/Audio Track Processing
      peerConnectionRef.current.ontrack = (event) => {
        if (event.track.kind === "video" && videoRef.current) {
          videoRef.current.srcObject = event.streams[0];
          videoRef.current.onplaying = () => {
            // Add console logs, etc. as needed
          };
        } else if (event.track.kind === "audio" && audioRef.current) {
          audioRef.current.srcObject = event.streams[0];
          // Bypass autoplay policy
          audioRef.current.play().catch((e) => {
            // Replay may be required after user interaction
            console.warn("Block audio autoplay:", e);
          });
        }
      };

      // Avatar Composer Creation
      avatarSynthesizerRef.current = new SpeechSDK.AvatarSynthesizer(
        speechConfig,
        avatarConfig
      );

      // Start avatar
      const result = await avatarSynthesizerRef.current.startAvatarAsync(
        peerConnectionRef.current
      );
      if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
        setIsReady(true);
      } else {
        throw new Error("Unable to start Avatar.");
      }
    } catch (error) {
      console.error("Avatar initialization error:", error);
    }
  };

  const speakQuestion = async (text) => {
    if (!avatarSynthesizerRef.current || !text) return;
    try {
      setIsPlaying(true);
      // Generate SSML
      const ssml = `
        <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">
          <voice name="en-US-JennyNeural">
            ${text
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&apos;")
              .replace(
                /\*\*([^*]+)\*\*/g,
                '<emphasis level="strong">$1</emphasis>'
              )}
            </voice> 
        </speak>
      `;
      const result = await avatarSynthesizerRef.current.speakSsmlAsync(ssml);
      if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
        if (onQuestionComplete) onQuestionComplete();
      }
    } catch (error) {
      console.error("Error playing question:", error);
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div
      className="avatar-container"
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="avatar-video"
        style={{
          width: "220px",
          height: "320px",
          objectFit: "cover",
          borderRadius: "16px",
          background: "#000",
        }}
      />
      {/* Audio element for playing audio tracks */}
      <audio ref={audioRef} autoPlay style={{ display: "none" }} />
    </div>
  );
};

export default AvatarComponent;
