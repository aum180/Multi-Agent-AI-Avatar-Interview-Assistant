import React from "react";

const ConsentModal = ({ onAccept = () => {}, onDecline = () => {}, title = "Consent", description = "" }) => {
  return (
    <div className="consent-modal-backdrop" role="dialog" aria-modal="true">
      <div className="consent-modal">
        <h3>{title}</h3>
        <p style={{ whiteSpace: "pre-line" }}>{description}</p>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
          <button className="button-secondary" onClick={onDecline}>
            Decline
          </button>
          <button className="button" onClick={onAccept}>
            I consent — Start proctoring
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConsentModal;
