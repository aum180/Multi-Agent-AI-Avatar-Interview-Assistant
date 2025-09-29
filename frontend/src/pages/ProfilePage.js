import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LoadingIndicator from "components/common/LoadingIndicator";
import api from "services/api";

const ProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [resume, setResume] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [resumeContent, setResumeContent] = useState("");

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const userResponse = await api.get(`/api/users/${userId}`);
      setUser(userResponse.data);
      try {
        const resumeResponse = await api.get(`/api/resumes/${userId}`);
        setResume(resumeResponse.data);
        setResumeContent(
          resumeResponse.data.resumeContent?.resumeContent || ""
        );
      } catch (resumeError) {
        if (resumeError.response?.status !== 404) throw resumeError;
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching user data:", error);
      setError("An error occurred while fetching user information.");
      setIsLoading(false);
    }
  };

  const handleResumeChange = (e) => {
    setResumeContent(e.target.value);
  };

  const handleSaveResume = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await api.post(`/api/resumes/${userId}/create`, {
        personalInfo: { name: user.name },
        applicationInfo: {
          company: user.companyName,
          position: user.jobPosition,
        },
        resumeContent: { resumeContent }, // Send as a single field
      });
      await fetchUserData();
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving resume:", error);
      setError("An error occurred while saving the resume.");
      setIsLoading(false);
    }
  };

  const handleStartInterview = async () => {
    try {
      setIsLoading(true);
      if (user) {
        await api.post("/api/interviews/research", {
          userId,
          companyName: user.companyName,
          jobPosition: user.jobPosition,
        });
        await api.post("/api/interviews/generate-questions", {
          userId,
          companyId: user.companyName.toLowerCase().replace(" ", "_"),
        });
        navigate(`/interview/${userId}`);
      }
    } catch (error) {
      console.error("Interview preparation error:", error);
      setError("An error occurred during interview preparation.");
      setIsLoading(false);
    }
  };

  if (isLoading && !resume) {
    return <LoadingIndicator message="Loading user information..." />;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  return (
    <div className="profile-container">
      <h1>Profile Information</h1>
      {user && (
        <div className="user-info">
          <h2>{user.name}'s Information</h2>
          <p>
            <strong>Company Applied:</strong> {user.companyName}
          </p>
          <p>
            <strong>Position Applied:</strong> {user.jobPosition}
          </p>
        </div>
      )}
      {resume ? (
        <div className="resume-info">
          <h2>Resume</h2>
          {isEditing ? (
            <div className="resume-edit-form">
              <textarea
                value={resumeContent}
                onChange={handleResumeChange}
                rows={20}
                style={{
                  minHeight: "400px",
                  width: "100%",
                  fontSize: "1.1rem",
                }}
              />
              <div className="button-group">
                <button onClick={handleSaveResume} disabled={isLoading}>
                  {isLoading ? "Saving..." : "Save"}
                </button>
                <button onClick={() => setIsEditing(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="resume-display">
              <pre
                style={{
                  background: "#f8f9fa",
                  padding: "24px",
                  borderRadius: "8px",
                  fontSize: "1.05rem",
                  whiteSpace: "pre-wrap",
                }}
              >
                {resumeContent}
              </pre>
              <div className="button-group">
                <button onClick={() => setIsEditing(true)}>Edit Resume</button>
                <button onClick={handleStartInterview} disabled={isLoading}>
                  {isLoading ? "Preparing..." : "Start Interview"}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="no-resume">
          <p>No resume has been registered. Please create your resume.</p>
          <button onClick={() => setIsEditing(true)}>Create Resume</button>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
