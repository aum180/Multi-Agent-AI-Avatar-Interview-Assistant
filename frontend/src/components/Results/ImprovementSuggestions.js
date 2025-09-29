import React from "react";

const ImprovementSuggestions = ({ evaluation }) => {
  // Extract improvement suggestions from evaluation
  const extractSuggestions = () => {
    // Find paragraphs that contain suggestions for improvement or advice
    const paragraphs = evaluation.split("\n\n").filter((p) => p.trim());

    const suggestionParagraphs = paragraphs.filter(
      (p) =>
        p.toLowerCase().includes("제안") ||
        p.toLowerCase().includes("조언") ||
        p.toLowerCase().includes("개선") ||
        p.toLowerCase().includes("향상") ||
        p.toLowerCase().includes("추천")
    );

    // If there are no suggestions for improvement, use the last paragraph (usually a conclusion or advice)
    if (suggestionParagraphs.length === 0 && paragraphs.length > 0) {
      return [paragraphs[paragraphs.length - 1]];
    }

    return suggestionParagraphs;
  };

  const suggestions = extractSuggestions();

  // Extract individual items from improvement suggestions (separated by number or bullet points)
  const extractItems = (text) => {
    const lines = text.split("\n");
    const items = [];
    let currentItem = "";

    for (const line of lines) {
      // Start of a new item (start with a number or bullet)
      if (/^\d+\.|\-|\•/.test(line.trim())) {
        if (currentItem) {
          items.push(currentItem.trim());
        }
        currentItem = line;
      } else {
        currentItem += " " + line;
      }
    }

    if (currentItem) {
      items.push(currentItem.trim());
    }

    return items.length > 0 ? items : [text];
  };

  return (
    <div className="improvement-suggestions">
      <h2>Improvement Suggestions</h2>

      {suggestions.length > 0 ? (
        <div className="suggestions-list">
          {suggestions.map((suggestion, index) => (
            <div key={index} className="suggestion-section">
              <h3>Proposal {index + 1}</h3>
              <ul>
                {extractItems(suggestion).map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p>No specific improvement suggestions found.</p>
      )}

      <div className="practice-resources">
        <h3>Additional Practice Materials</h3>
        <ul>
          <li>
            <a
              href="https://www.linkedin.com/learning/topics/interview-preparation"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn Learning - Interview Preparation Course
            </a>
          </li>
          <li>
            <a
              href="https://www.coursera.org/courses?query=interview%20preparation"
              target="_blank"
              rel="noopener noreferrer"
            >
              Coursera - Interview Preparation Course
            </a>
          </li>
          <li>
            <a
              href="https://www.youtube.com/results?search_query=job+interview+tips"
              target="_blank"
              rel="noopener noreferrer"
            >
              YouTube - Interview Tips Videos
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ImprovementSuggestions;
