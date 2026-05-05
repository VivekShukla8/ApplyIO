import React, { useContext } from "react";
import { Context } from "../../main";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import { RiInstagramFill } from "react-icons/ri";

function Footer() {
  const { isAuthorized } = useContext(Context);
  return (
    <footer className={isAuthorized ? "footerShow" : "footerHide"}>
      <div className="footer-top">
        <div className="footer-brand">
          {/* Same logo as navbar */}
          <Link to="/" className="nav-logo footer-logo-link">
            <div className="nav-logo-icon">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="15" stroke="#4361ee" strokeWidth="2"/>
                <path d="M10 18l4-4 4 4 4-4" stroke="#4361ee" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="nav-logo-text">
              <span className="nav-logo-title">APPLY</span>
              <span className="nav-logo-subtitle">IO</span>
            </div>
          </Link>
          <p>
            Your trusted platform to find dream jobs and connect with top employers worldwide.
          </p>
        </div>
        <div className="footer-links">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/job/getall">Browse Jobs</Link>
          <Link to="/applications/me">Applications</Link>
        </div>
        <div className="footer-links">
          <h4>Connect</h4>
          <Link to="https://github.com/VivekShukla8" target="_blank">
            <FaGithub /> GitHub
          </Link>
          <Link to="https://www.linkedin.com/in/vivek-shukla-40b05a258/" target="_blank">
            <FaLinkedin /> LinkedIn
          </Link>
          <Link to="https://leetcode.com/u/vivekshukla8823/" target="_blank">
            <SiLeetcode /> LeetCode
          </Link>
          <Link to="https://www.instagram.com/its_viv_vs" target="_blank">
            <RiInstagramFill /> Instagram
          </Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} ApplyIo. Built by Vivek Shukla.</span>
      </div>
    </footer>
  );
}

export default Footer;