import React from "react";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>
          &copy; {new Date().getFullYear()} Avatar Interview Assistant. All rights
          reserved.
        </p>
        <p>Powered by Azure AI Services, Semantic Kernel, and React.</p>
      </div>
    </footer>
  );
};

export default Footer;
