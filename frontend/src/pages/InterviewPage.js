import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AvatarComponent from "components/Avatar/AvatarComponent";
import ResponseRecorder from "components/Interview/ResponseRecorder";
import api from "services/api";

import ConsentModal from "components/common/ConsentModal";
import Proctoring from "components/Proctoring/Proctoring";
import ProctoringControls from "components/Proctoring/ProctoringControls";

// Image file import
import micIcon from "assets/images/mic-icon.png";
import textIcon from "assets/images/text-icon.png";

const InterviewPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  // Interview states
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isQuestionPlaying, setIsQuestionPlaying] = useState(false);
  const [isResponding, setIsResponding] = useState(false);
  const [isInterviewComplete, setIsInterviewComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [responseMode, setResponseMode] = useState(null); // "text" or "speech"

  // Proctoring & consent states
  const [consentGiven, setConsentGiven] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isProctoringActive, setIsProctoringActive] = useState(false);
  const [escalation, setEscalation] = useState(null); // { reason, score, events }

  const proctoringRef = useRef(null);

  useEffect(() => {
    fetchQuestions();
    // cleanup on unmount
    return () => {
      if (proctoringRef.current && proctoringRef.current.stop) {
        try {
          proctoringRef.current.stop();
        } catch (e) {}
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/interviews/questions/${userId}`);
      const fetched = response?.data?.questions || [];
      setQuestions(fetched);
      setLoading(false);

      if (fetched.length > 0) {
        // start with playing the first question after consent
        setIsQuestionPlaying(true);
      }
    } catch (err) {
      console.error("Question import error:", err);
      setError("An error occurred while retrieving the interview questions.");
      setLoading(false);
    }
  };

  // Consent callbacks
  const handleConsentAccept = () => {
    setConsentGiven(true);
    // start proctoring once consent given
    setIsProctoringActive(true);
  };
  const handleConsentDecline = () => {
    // go back to landing if user declines consent
    navigate("/");
  };

  // Proctoring callbacks
  const handleModelsLoaded = () => {
    setModelsLoaded(true);
  };

  // Backend responds to event submission with { action: "none"|"escalate", reason?, score? }
  const handleProctorEventResponse = (res) => {
    if (!res) return;
    if (res.action === "escalate") {
      // Pause interview and proctoring
      setEscalation({
        reason: res.reason || "Multiple integrity events detected",
        score: res.score || null,
        events: res.events || [],
      });
      setIsProctoringActive(false);
      // pause any playing / responding
      setIsQuestionPlaying(false);
      setIsResponding(false);
    }
  };

  // Avatar notifies that question audio/animation finished -> start response selection
  const handleQuestionComplete = () => {
    setIsQuestionPlaying(false);
    setResponseMode(null);
    setIsResponding(true);
  };

  const handleResponseModeSelect = (mode) => {
    setResponseMode(mode);
  };

  const handleResponseComplete = (response) => {
    // ResponseRecorder called onRecordingComplete with answer text
    setIsResponding(false);
    setResponseMode(null);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setIsQuestionPlaying(true);
    } else {
      setIsInterviewComplete(true);
      generateEvaluation();
      // stop proctoring when interview completes
      setIsProctoringActive(false);
      if (proctoringRef.current && proctoringRef.current.stop) {
        try {
          proctoringRef.current.stop();
        } catch (e) {}
      }
    }
  };

  // Called when escalation is manually cleared (after human review)
  const handleResumeInterview = () => {
    setEscalation(null);
    setIsProctoringActive(true);
    // resume where left off: if no question playing and not responding, re-enable playing
    if (!isQuestionPlaying && !isResponding && !isInterviewComplete) {
      setIsQuestionPlaying(true);
    }
  };

  const handleEndInterview = () => {
    // Stop proctoring and go to results/summary
    setIsProctoringActive(false);
    if (proctoringRef.current && proctoringRef.current.stop) {
      try {
        proctoringRef.current.stop();
      } catch (e) {}
    }
    navigate(`/results/${userId}`);
  };

  const generateEvaluation = async () => {
    try {
      await api.post("/api/evaluations/generate", {
        userId,
        companyId: localStorage.getItem("companyId"),
      });
      navigate(`/results/${userId}`);
    } catch (err) {
      console.error("Assessment creation error:", err);
      setError("An error occurred while generating the interview assessment.");
    }
  };

  if (loading) {
    return <div className="loading">Preparing for interview...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!consentGiven) {
    // Show consent modal before granting camera/mic access
    return (
      <ConsentModal
        onAccept={handleConsentAccept}
        onDecline={handleConsentDecline}
        title="Camera & Microphone Consent"
        description={
          "To maintain interview integrity we will analyze your camera and microphone locally in your browser.\n\n" +
          "- No raw video is uploaded without additional explicit consent.\n" +
          "- Only structured events (e.g., 'no_face_detected', 'multiple_faces') are sent to the server.\n" +
          "- If a serious integrity issue is detected this session will be paused and flagged for human review.\n\n" +
          "Please accept to continue."
        }
      />
    );
  }

  if (questions.length === 0) {
    return <div className="no-questions">There are no interview questions.</div>;
  }

  return (
    <div className="interview-page container">
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1>Interview simulation</h1>
        <ProctoringControls
          active={isProctoringActive}
          onToggle={() => setIsProctoringActive((s) => !s)}
        />
      </header>

      {/* Proctoring component (hidden video) */}
      <Proctoring
        ref={proctoringRef}
        userId={userId}
        interviewId={`interview_${userId}`}
        active={isProctoringActive}
        onModelsLoaded={handleModelsLoaded}
        onEventResponse={handleProctorEventResponse}
      />

      {/* Escalation banner / pause UI */}
      {escalation && (
        <div className="escalation-banner" style={{ marginBottom: 16 }}>
          <h3>Interview paused — flagged for review</h3>
          <p>
            Reason: <strong>{escalation.reason}</strong>
            {escalation.score !== null && <span> — score: {escalation.score}</span>}
          </p>
          <p className="small-muted">
            This session is paused and will be reviewed by our team. If you believe this is a mistake, contact support.
          </p>
          <div style={{ marginTop: 12 }}>
            <button className="button-secondary" onClick={handleResumeInterview} style={{ marginRight: 8 }}>
              Resume (after review)
            </button>
            <button className="button" onClick={handleEndInterview}>
              End Interview & View Results
            </button>
          </div>
        </div>
      )}

      {/* Question display */}
      {!escalation && (
        <>
          <div className="question-display" style={{ marginBottom: 18 }}>
            <h2>
              Question {currentQuestionIndex + 1}/{questions.length}
            </h2>
            <p>{questions[currentQuestionIndex]}</p>
          </div>

          <div className="avatar-section" style={{ marginBottom: 18 }}>
            <AvatarComponent
              question={isQuestionPlaying ? questions[currentQuestionIndex] : null}
              onQuestionComplete={handleQuestionComplete}
            />
          </div>

          {/* Choose response mode */}
          {isResponding && !responseMode && (
            <div className="response-mode-selection" style={{ marginBottom: 18 }}>
              <h3>Choose how you respond</h3>
              <div className="button-group">
                <button
                  className="btn-mode-selection text-mode"
                  onClick={() => handleResponseModeSelect("text")}
                >
                  <img src={textIcon} alt="Reply with text" className="mode-icon" />
                  <span className="mode-label">Reply with text</span>
                </button>

                <button
                  className="btn-mode-selection speech-mode"
                  onClick={() => handleResponseModeSelect("speech")}
                >
                  <img src={micIcon} alt="Reply with your voice" className="mode-icon" />
                  <span className="mode-label">Reply with your voice</span>
                </button>
              </div>
            </div>
          )}

          {/* Recorder */}
          {isResponding && responseMode && (
            <div className="recorder-section" style={{ marginBottom: 18 }}>
              <ResponseRecorder
                userId={userId}
                questionId={`q${currentQuestionIndex + 1}`}
                questionText={questions[currentQuestionIndex]}
                onRecordingComplete={handleResponseComplete}
                mode={responseMode}
              />
            </div>
          )}

          {/* Next button */}
          {!isQuestionPlaying && !isResponding && !isInterviewComplete && (
            <button
              className="next-question-button button"
              onClick={() => {
                setIsQuestionPlaying(true);
                setIsResponding(false);
              }}
            >
              {currentQuestionIndex === 0 ? "Interview begins" : "Next question"}
            </button>
          )}
        </>
      )}

      {/* Interview complete */}
      {isInterviewComplete && (
        <div className="interview-complete" style={{ marginTop: 18 }}>
          <h2>The interview is complete!</h2>
          <p>Analyzing the results...</p>
        </div>
      )}
    </div>
  );
};

export default InterviewPage;
