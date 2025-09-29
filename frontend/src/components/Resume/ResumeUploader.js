import React, { useState } from "react";
import api from "services/api";

const ResumeUploader = ({ userId, onResumeUploaded, isUploading }) => {
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState(null);

  const isTextDisabled = !!resumeFile;
  const isFileDisabled = !!resumeText;

  const handleTextChange = (e) => {
    setResumeText(e.target.value);
    if (e.target.value) setResumeFile(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      setError("Supported file formats: PDF, DOC, DOCX.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be 10MB or smaller.");
      return;
    }

    setError(null);
    setResumeFile(file);
    setResumeText("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeText && !resumeFile) {
      setError("Please write or upload your resume.");
      return;
    }
    setError(null);

    try {
      if (resumeFile) {
        const formData = new FormData();
        formData.append("file", resumeFile);

        await api.post(`/api/resumes/${userId}/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post(`/api/resumes/${userId}/create`, {
          resumeContent: resumeText,
        });
      }

      onResumeUploaded();
    } catch (err) {
      console.error("Error uploading resume:", err);
      setError("Failed to save resume. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Write your resume</label>
        <textarea
          value={resumeText}
          onChange={handleTextChange}
          placeholder="Write your full resume here..."
          rows={15}
          disabled={isTextDisabled || isUploading}
          style={{ width: "100%", fontSize: "1rem" }}
        />
      </div>

      <div className="form-group">
        <label>Or upload your resume (PDF, DOC, DOCX)</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          disabled={isFileDisabled || isUploading}
        />
        {resumeFile && <p>Selected file: {resumeFile.name}</p>}
      </div>

      {error && <p className="error-message">{error}</p>}

      <button type="submit" disabled={isUploading}>
        {isUploading ? "Uploading..." : "Submit Resume"}
      </button>
    </form>
  );
};

export default ResumeUploader;
