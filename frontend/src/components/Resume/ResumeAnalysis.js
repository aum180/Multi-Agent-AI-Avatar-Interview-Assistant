import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { createResume } from "../../services/api";
import Button from "../common/Button";
import "../../styles/components/resume-form.css";

const ResumeForm = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    position: "",
    education: "",
    skills: "",
    experience: "",
    projects: "",
    certifications: "",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Please enter your name";
    if (!formData.email.trim()) newErrors.email = "Please enter your email";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Please enter a valid email address";
    if (!formData.phone.trim()) newErrors.phone = "Please enter your phone number";
    else if (
      !/^\+?[0-9]{7,15}$/.test(formData.phone)
    ) {
      newErrors.phone = "Please enter a valid phone number";
    }
    if (!formData.company.trim())
      newErrors.company = "Please enter the company name";
    if (!formData.position.trim())
      newErrors.position = "Please enter the job position";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Build resume data
      const resumeData = {
        personalInfo: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        },
        applicationInfo: {
          company: formData.company,
          position: formData.position,
        },
        resumeContent: {
          education: formData.education,
          skills: formData.skills,
          experience: formData.experience,
          projects: formData.projects,
          certifications: formData.certifications,
        },
      };

      // Save resume via API
      const userId = "user_" + new Date().getTime(); // Temporary user ID
      const response = await createResume(userId, resumeData);

      // Login
      login(userId, formData.name, {
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        position: formData.position,
      });

      // Redirect to interview prep page
      navigate(`/interview-prep/${userId}`);
    } catch (error) {
      console.error("Error saving resume:", error);
      setErrors({
        submit: "An error occurred while saving your resume. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="resume-form-container">
      <h2 className="form-title">Create Resume</h2>
      <p className="form-description">
        Enter the information below to start preparing for your interview.
      </p>

      <form onSubmit={handleSubmit} className="resume-form">
        <div className="form-section">
          <h3>Basic Information</h3>

          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
            />
            {errors.name && <p className="error-message">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
            />
            {errors.email && <p className="error-message">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number *</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="010-1234-5678"
            />
            {errors.phone && <p className="error-message">{errors.phone}</p>}
          </div>
        </div>

        <div className="form-section">
          <h3>Application Information</h3>

          <div className="form-group">
            <label htmlFor="company">Company *</label>
            <input
              type="text"
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
              placeholder="Enter company name"
            />
            {errors.company && (
              <p className="error-message">{errors.company}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="position">Position *</label>
            <input
              type="text"
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              placeholder="Enter job position"
            />
            {errors.position && (
              <p className="error-message">{errors.position}</p>
            )}
          </div>
        </div>

        <div className="form-section">
          <h3>Resume Content</h3>

          <div className="form-group">
            <label htmlFor="education">Education</label>
            <textarea
              id="education"
              name="education"
              value={formData.education}
              onChange={handleChange}
              placeholder="School name, major, graduation year, etc."
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="skills">Skills</label>
            <textarea
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="List your technical skills"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="experience">Experience</label>
            <textarea
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              placeholder="Company, role, duration, key responsibilities"
              rows="5"
            />
          </div>

          <div className="form-group">
            <label htmlFor="projects">Projects</label>
            <textarea
              id="projects"
              name="projects"
              value={formData.projects}
              onChange={handleChange}
              placeholder="Project name, role, technologies used, results"
              rows="5"
            />
          </div>

          <div className="form-group">
            <label htmlFor="certifications">Certifications / Awards</label>
            <textarea
              id="certifications"
              name="certifications"
              value={formData.certifications}
              onChange={handleChange}
              placeholder="Certification name, date, awards, etc."
              rows="3"
            />
          </div>
        </div>

        {errors.submit && (
          <p className="error-message submit-error">{errors.submit}</p>
        )}

        <div className="form-actions">
          <Button type="submit" disabled={isLoading} className="submit-button">
            {isLoading ? "Saving..." : "Save Resume"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ResumeForm;
