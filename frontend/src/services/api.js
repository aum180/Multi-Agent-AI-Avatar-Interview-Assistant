import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
});

export const saveResumeData = async (resumeData) => {
  try {
    const response = await fetch("/api/resumes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(resumeData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error saving resume:", error);
    throw error;
  }
};

// Proctoring helpers
export const postProctorEvent = async (payload) => {
  // payload: { userId, interviewId, eventType, timestamp, metadata }
  try {
    const response = await api.post("/api/proctoring/events", payload);
    return response.data;
  } catch (err) {
    console.error("Failed to post proctor event:", err);
    // return null to continue client-side gracefully
    return null;
  }
};

export const getProctorEvents = async (userId) => {
  try {
    const response = await api.get(`/api/proctoring/events/${userId}`);
    return response.data;
  } catch (err) {
    console.error("Failed to fetch proctoring events:", err);
    return null;
  }
};

api.interceptors.request.use(
  (config) => {
    // Log request (dev)
    if (config && config.url) {
      console.log(`Sending ${String(config.method).toUpperCase()} request to: ${config.url}`);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error.response || error);
    const errorMessage =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      "An error occurred while communicating with the server.";
    error.userMessage = errorMessage;
    return Promise.reject(error);
  }
);

export default api;
