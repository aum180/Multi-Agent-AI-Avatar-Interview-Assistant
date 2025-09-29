import React from "react";
import { Link } from "react-router-dom";

const Header = () => {
  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          AI Interview Coaching
        </Link>
        <nav className="nav">
          <ul>
            <li>
              <a
                href="https://github.com/weg-9000/Multi-agent-AI-Avatar-Interview-Assistant"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Repository
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;

/*
👉 In simple terms:
This Header component creates a website header bar with:
A clickable logo that takes you to the home page.
A navigation menu with a link to the project’s GitHub repository.
*/