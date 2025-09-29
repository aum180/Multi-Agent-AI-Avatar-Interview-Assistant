import React, { createContext, useState, useContext } from "react";

// Create context
const InterviewContext = createContext();

// Context provider component
export const InterviewProvider = ({ children }) => {
  const [interviewData, setInterviewData] = useState({
    userId: null,
    companyName: "",
    jobPosition: "",
    questions: [],
    currentQuestionIndex: 0,
    responses: [],
    evaluation: null,
    isComplete: false,
  });

  // Set user info
  const setUserInfo = (userId, companyName, jobPosition) => {
    setInterviewData((prev) => ({
      ...prev,
      userId,
      companyName,
      jobPosition,
    }));
  };

  // Set questions
  const setQuestions = (questions) => {
    setInterviewData((prev) => ({
      ...prev,
      questions,
      currentQuestionIndex: 0,
    }));
  };

  // Move to next question
  const nextQuestion = () => {
    if (
      interviewData.currentQuestionIndex <
      interviewData.questions.length - 1
    ) {
      setInterviewData((prev) => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
      }));
      return true;
    }
    return false;
  };

  // Add response
  const addResponse = (questionIndex, response) => {
    setInterviewData((prev) => {
      const newResponses = [...prev.responses];
      newResponses[questionIndex] = response;

      return {
        ...prev,
        responses: newResponses,
      };
    });
  };

  // Set evaluation
  const setEvaluation = (evaluation) => {
    setInterviewData((prev) => ({
      ...prev,
      evaluation,
      isComplete: true,
    }));
  };

  // Reset interview
  const resetInterview = () => {
    setInterviewData({
      userId: null,
      companyName: "",
      jobPosition: "",
      questions: [],
      currentQuestionIndex: 0,
      responses: [],
      evaluation: null,
      isComplete: false,
    });
  };

  // Context value
  const value = {
    interviewData,
    setUserInfo,
    setQuestions,
    nextQuestion,
    addResponse,
    setEvaluation,
    resetInterview,
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
};

// Custom hook
export const useInterview = () => {
  const context = useContext(InterviewContext);

  if (!context) {
    throw new Error("useInterview must be used within an InterviewProvider");
  }

  return context;
};

/*

👉 So in short:
This is an Interview Context Provider that manages all interview-related state across the app.

Stores user info, company, job position, questions, current index, responses, and evaluation.

Provides functions to:
  → setUserInfo – set candidate & job details.
  → setQuestions – load interview questions.
  → nextQuestion – move to the next question.
  → addResponse – save a candidate’s response.
  → setEvaluation – store evaluation & mark interview complete.
  → resetInterview – reset everything.

And with useInterview(), any component can access or update the interview state.

*/