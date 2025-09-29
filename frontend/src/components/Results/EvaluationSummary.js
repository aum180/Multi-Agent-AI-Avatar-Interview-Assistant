import React from "react";

const EvaluationSummary = ({ evaluation }) => {
  // Extract key sections from evaluation results
  const extractSections = () => {
    // Simple implementation: Split into paragraphs and consider each paragraph as a section.
    const paragraphs = evaluation.split("\n\n").filter((p) => p.trim());

    // The first paragraph is usually a summary of the whole
    const summary = paragraphs[0] || "";

    // Find the Strengths and Weaknesses section
    const strengthsIndex = paragraphs.findIndex(
      (p) =>
        p.toLowerCase().includes("Strengths") || p.toLowerCase().includes("Merit")
    );

    const weaknessesIndex = paragraphs.findIndex(
      (p) =>
        p.toLowerCase().includes("Weaknesses") || p.toLowerCase().includes("Improvements")
    );

    const strengths = strengthsIndex !== -1 ? paragraphs[strengthsIndex] : "";
    const weaknesses =
      weaknessesIndex !== -1 ? paragraphs[weaknessesIndex] : "";

    return { summary, strengths, weaknesses };
  };

  const { summary, strengths, weaknesses } = extractSections();

  return (
    <div className="evaluation-summary">
      <h2>Evaluation Summary</h2>

      <div className="summary-section">
        <h3>Comprehensive evaluation</h3>
        <p>{summary}</p>
      </div>

      {strengths && (
        <div className="strengths-section">
          <h3>Strengths</h3>
          <p>{strengths}</p>
        </div>
      )}

      {weaknesses && (
        <div className="weaknesses-section">
          <h3>Improvements</h3>
          <p>{weaknesses}</p>
        </div>
      )}

      <div className="full-evaluation">
        <h3>Overall Rating</h3>
        <div className="evaluation-text">
          {evaluation.split("\n").map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EvaluationSummary;


/*

👉 So in short:
This is an Evaluation Summary component that takes an evaluation text and organizes it into sections.
  - It splits the evaluation into paragraphs.
  - The first paragraph is treated as the overall summary.
  - It tries to detect and display Strengths and Weaknesses/Improvements sections.

  - It then renders:
    -> Comprehensive evaluation (summary)
    -> Strengths (if found)
    -> Improvements (if found)
    -> Overall Rating (shows the full evaluation text, line by line).

*/