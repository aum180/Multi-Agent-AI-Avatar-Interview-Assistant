import React from "react";

const ProctoringControls = ({ active = false, onToggle = () => {} }) => {
  return (
    <div className="proctor-controls">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div className="proctor-badge" title={active ? "Proctoring active" : "Proctoring inactive"}>
          <div className="live-dot" style={{ background: active ? "var(--success)" : "#ccc" }} />
          <div style={{ fontSize: 13 }}>{active ? "Proctoring" : "Proctoring off"}</div>
        </div>
      </div>

      <button className="button-secondary" onClick={onToggle}>
        {active ? "Pause Proctoring" : "Enable Proctoring"}
      </button>
    </div>
  );
};

export default ProctoringControls;
