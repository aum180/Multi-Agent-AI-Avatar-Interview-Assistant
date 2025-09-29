import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "services/api";
import ResumeUploader from "components/Resume/ResumeUploader";

const HomePage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [userData, setUserData] = useState({
    name: "",
    companyName: "",
    jobPosition: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState(null);

  useEffect(() => {
    const pos = localStorage.getItem("selectedPosition");
    if (pos) {
      setSelectedPosition(JSON.parse(pos));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitUserInfo = async (e) => {
    e.preventDefault();
    if (!userData.name || !userData.companyName || !userData.jobPosition) {
      setError("Please fill all fields.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await api.post("/api/users/create", userData);
      setUserId(response.data.userId);

      localStorage.setItem(
        "companyId",
        userData.companyName.toLowerCase().replace(/\s+/g, "_")
      );

      setStep(2);
    } catch (err) {
      console.error("Error saving user info:", err);
      setError("An error occurred while saving user info.");
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUploaded = async () => {
    try {
      setLoading(true);
      setError(null);

      await api.post("/api/interviews/research", {
        userId,
        companyName: userData.companyName || selectedPosition?.company,
        jobPosition: userData.jobPosition || selectedPosition?.title,
      });

      await api.post("/api/interviews/generate-questions", {
        userId,
        companyId:
          userData.companyName?.toLowerCase().replace(/\s+/g, "_") ||
          selectedPosition?.company.toLowerCase().replace(/\s+/g, "_"),
      });

      navigate(`/interview/${userId}`);
    } catch (err) {
      console.error("Error processing resume:", err);
      setError("An error occurred while processing your resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-form-container">
      {step === 1 ? (
        <form onSubmit={handleSubmitUserInfo} className="form-container">
          <h2 className="form-title">Basic Information</h2>

          {selectedPosition && (
            <p>
              Selected:{" "}
              <strong>
                {selectedPosition.title} at {selectedPosition.company}
              </strong>
            </p>
          )}

          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={userData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="companyName">Company Name</label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              value={userData.companyName}
              onChange={handleInputChange}
              placeholder={selectedPosition?.company || ""}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="jobPosition">Job Position</label>
            <input
              type="text"
              id="jobPosition"
              name="jobPosition"
              value={userData.jobPosition}
              onChange={handleInputChange}
              placeholder={selectedPosition?.title || ""}
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? "Processing..." : "Next"}
          </button>
        </form>
      ) : (
        <div className="form-container">
          <h2 className="form-title">Submit Your Resume</h2>
          <ResumeUploader
            userId={userId}
            onResumeUploaded={handleResumeUploaded}
            isUploading={loading}
          />
          {error && <p className="error-message">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default HomePage;
