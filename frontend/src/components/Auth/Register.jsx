import React, { useContext, useState } from "react";
import { FaRegUser } from "react-icons/fa";
import { MdOutlineMailOutline } from "react-icons/md";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { FaPencilAlt } from "react-icons/fa";
import { FaPhoneFlip } from "react-icons/fa6";
import { HiOutlineLockClosed } from "react-icons/hi";
import { BsPerson } from "react-icons/bs";
import { RiShieldCheckLine, RiFlashlightLine } from "react-icons/ri";
import { Link, Navigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Context } from "../../main";

const RegisterIllustration = () => (
  <svg viewBox="0 0 500 420" fill="none" xmlns="http://www.w3.org/2000/svg" className="login-illustration">
    {/* Clipboard */}
    <rect x="150" y="30" width="200" height="280" rx="14" fill="#e8e0f0" fillOpacity="0.7"/>
    <rect x="185" y="15" width="130" height="30" rx="15" fill="#d8d0e8"/>
    <circle cx="250" cy="30" r="6" fill="#fff"/>
    {/* Form lines */}
    <rect x="180" y="70" width="140" height="12" rx="6" fill="#c7d2fe"/>
    <rect x="180" y="100" width="140" height="28" rx="6" fill="#fff" stroke="#d8d0e8" strokeWidth="1.5"/>
    <rect x="180" y="145" width="140" height="12" rx="6" fill="#c7d2fe"/>
    <rect x="180" y="175" width="140" height="28" rx="6" fill="#fff" stroke="#d8d0e8" strokeWidth="1.5"/>
    <rect x="180" y="220" width="140" height="12" rx="6" fill="#c7d2fe"/>
    <rect x="180" y="250" width="140" height="28" rx="14" fill="#4361ee" fillOpacity="0.8"/>
    {/* Checkmarks */}
    <circle cx="175" cy="114" r="8" fill="#10b981"/>
    <path d="M172 114l3 3 5-5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="175" cy="189" r="8" fill="#10b981"/>
    <path d="M172 189l3 3 5-5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
    {/* Person icon */}
    <g transform="translate(60, 100)">
      <circle cx="30" cy="30" r="30" fill="#fff" fillOpacity="0.85"/>
      <circle cx="30" cy="24" r="10" fill="#4361ee"/>
      <path d="M14 46c0-9 7-16 16-16s16 7 16 16" fill="#4361ee"/>
    </g>
    {/* Star badge */}
    <g transform="translate(370, 70)">
      <circle cx="24" cy="24" r="24" fill="#fff" fillOpacity="0.85"/>
      <path d="M24 12l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z" fill="#f59e0b"/>
    </g>
    {/* Plus icon */}
    <g transform="translate(380, 250)">
      <rect width="48" height="48" rx="12" fill="#fff" fillOpacity="0.8"/>
      <line x1="24" y1="14" x2="24" y2="34" stroke="#4361ee" strokeWidth="3" strokeLinecap="round"/>
      <line x1="14" y1="24" x2="34" y2="24" stroke="#4361ee" strokeWidth="3" strokeLinecap="round"/>
    </g>
    {/* Orbit */}
    <ellipse cx="250" cy="200" rx="190" ry="120" stroke="#c7d2fe" strokeWidth="1.5" strokeDasharray="6 6" fill="none"/>
  </svg>
);

const Register = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { isAuthorized, setIsAuthorized, setUser } = useContext(Context);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/user/register",
        { name, phone, email, role, password },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      toast.success(data.message);
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setRole("");
      setIsAuthorized(true);
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthorized) {
    return <Navigate to="/" />;
  }

  return (
    <section className="login-page">
      {/* Left — Form */}
      <div className="login-left">
        <div className="login-logo">
          <div className="login-logo-icon">
            <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="15" stroke="#4361ee" strokeWidth="2"/>
              <path d="M10 18l4-4 4 4 4-4" stroke="#4361ee" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="login-logo-text">
            <span className="login-logo-title">APPLY</span>
            <span className="login-logo-sub">IO</span>
          </div>
        </div>

        <h1 className="login-heading">Get started 🚀</h1>
        <p className="login-subtext">Create your account and start your journey</p>

        <form className="login-form" onSubmit={handleRegister}>
          <div className="login-field">
            <label>REGISTER AS</label>
            <div className="login-input-wrap">
              <span className="login-icon-box"><FaRegUser /></span>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="">Select Role</option>
                <option value="Employer">Employer</option>
                <option value="Job Seeker">Job Seeker</option>
              </select>
            </div>
          </div>

          <div className="login-field">
            <label>FULL NAME</label>
            <div className="login-input-wrap">
              <span className="login-icon-box"><FaPencilAlt /></span>
              <input type="text" placeholder="Enter your name" value={name}
                onChange={(e) => setName(e.target.value)} />
            </div>
          </div>

          <div className="login-field">
            <label>EMAIL ADDRESS</label>
            <div className="login-input-wrap">
              <span className="login-icon-box"><MdOutlineMailOutline /></span>
              <input type="email" placeholder="you@example.com" value={email}
                onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="login-field">
            <label>PHONE NUMBER</label>
            <div className="login-input-wrap">
              <span className="login-icon-box"><FaPhoneFlip /></span>
              <input type="number" placeholder="Enter your phone" value={phone}
                onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <div className="login-field">
            <label>PASSWORD</label>
            <div className="login-input-wrap">
              <span className="login-icon-box"><HiOutlineLockClosed /></span>
              <input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password}
                onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="login-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}>
                {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"} →
          </button>

          <div className="login-divider"><span>OR</span></div>

          <Link to="/login" className="login-create-btn">
            <BsPerson className="login-create-icon" />
            Already have an account? Login
          </Link>
        </form>

        <div className="login-security-badge">
          <RiShieldCheckLine className="login-security-icon" />
          <div>
            <strong>Your data is secure with us</strong>
            <p>We use industry standard encryption to protect your data.</p>
          </div>
        </div>
      </div>

      {/* Right — Illustration */}
      <div className="login-right">
        <div className="login-illustration-wrap">
          <RegisterIllustration />
        </div>
        <div className="login-features">
          <div className="login-feature-item">
            <RiShieldCheckLine />
            <div>
              <strong>Verified Jobs</strong>
              <p>All jobs are verified</p>
            </div>
          </div>
          <span className="login-feature-divider"></span>
          <div className="login-feature-item">
            <RiFlashlightLine />
            <div>
              <strong>AI Screening</strong>
              <p>Smart resume matching</p>
            </div>
          </div>
          <span className="login-feature-divider"></span>
          <div className="login-feature-item">
            <BsPerson />
            <div>
              <strong>Free Forever</strong>
              <p>No hidden charges</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Register;
