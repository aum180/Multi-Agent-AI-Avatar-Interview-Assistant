import React from "react";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  // Define all possible interview positions here
  const positions = [
    // IT / Tech roles
    { title: "Front-End Developer", company: "FAANG", stream: "Information Technology" },
    { title: "Backend Developer", company: "Startup", stream: "Information Technology" },
    { title: "Data Scientist", company: "Fortune 500", stream: "Information Technology" },
    { title: "Machine Learning Engineer", company: "MAANG", stream: "Information Technology" },
    { title: "Cloud Engineer", company: "Big 4", stream: "Information Technology" },

    // Finance roles
    { title: "Financial Analyst", company: "Fortune 500", stream: "Finance" },
    { title: "Investment Banker", company: "Big 4", stream: "Finance" },
    { title: "Risk Manager", company: "Global Bank", stream: "Finance" },

    // HR roles
    { title: "HR Manager", company: "Large Enterprise", stream: "Human Resources" },
    { title: "Talent Acquisition Specialist", company: "Startup", stream: "Human Resources" },

    // Marketing & Sales
    { title: "Marketing Manager", company: "Fortune 500", stream: "Marketing & Sales" },
    { title: "Sales Executive", company: "Startup", stream: "Marketing & Sales" },
    { title: "Digital Marketing Specialist", company: "MAANG", stream: "Marketing & Sales" },

    // Operations
    { title: "Operations Manager", company: "Global Supply Chain", stream: "Operations" },
    { title: "Business Analyst", company: "Big 4", stream: "Operations" },

    // R&D
    { title: "Research Scientist", company: "Tech Giant", stream: "R&D" },
    { title: "Product Innovation Manager", company: "Fortune 500", stream: "R&D" },

    // Product & General Management
    { title: "Product Manager", company: "FAANG", stream: "Product Management" },
    { title: "General Manager", company: "Large Enterprise", stream: "General Management" },
  ];

  const handlePositionSelect = (index) => {
    // Save selected position to localStorage
    localStorage.setItem("selectedPosition", JSON.stringify(positions[index]));
    // Navigate to HomePage
    navigate("/home");
  };

  return (
    <main className="main-container">
      <h1 className="main-title">AI Interview Coaching System</h1>
      <p className="main-subtitle">
        From expected interview questions to answer feedback, AI can help across all domains.
      </p>

      <div className="start-interview-container">
        <button onClick={() => navigate("/home")} className="button">
          Start a General Interview
        </button>
      </div>

      <div className="interview-container">
        <h2>Select an interview position</h2>

        <div className="position-cards">
          {positions.map((pos, index) => (
            <div key={index} className="position-card">
              <p className="company-name">{pos.company}</p>
              <h3 className="position-title">{pos.title}</h3>
              <span className="position-label">{pos.stream} Interview</span>
              <button
                className="button-secondary position-button"
                onClick={() => handlePositionSelect(index)}
              >
                <span>Start the interview</span>
              </button>
            </div>
          ))}
        </div>

        <div className="question-display" style={{ marginTop: "60px" }}>
          <h2>Sample Interview Question</h2>
          <p>
            Can you share a challenging situation in your field ({positions[0].stream}) and how you solved it?
          </p>
        </div>
      </div>
    </main>
  );
};

export default LandingPage;
