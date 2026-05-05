import React, { useContext, useState } from "react";
import { MdOutlineMailOutline } from "react-icons/md";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { Link, Navigate } from "react-router-dom";
import { FaRegUser } from "react-icons/fa";
import { RiShieldCheckLine, RiFlashlightLine } from "react-icons/ri";
import { BsPerson } from "react-icons/bs";
import { HiOutlineLockClosed } from "react-icons/hi";
import axios from "axios";
import toast from "react-hot-toast";
import { Context } from "../../main";


const LoginIllustration = () => (
  <svg viewBox="0 0 500 420" fill="none" xmlns="http://www.w3.org/2000/svg" className="login-illustration">
    {/* Browser window */}
    <rect x="120" y="40" width="260" height="200" rx="12" fill="#e8e0f0" fillOpacity="0.7"/>
    <rect x="120" y="40" width="260" height="32" rx="12" fill="#d8d0e8"/>
    <circle cx="140" cy="56" r="4" fill="#fff"/>
    <circle cx="154" cy="56" r="4" fill="#fff"/>
    <circle cx="168" cy="56" r="4" fill="#fff"/>
    {/* User avatar in browser */}
    <circle cx="250" cy="110" r="22" fill="#c7d2fe"/>
    <circle cx="250" cy="103" r="9" fill="#4361ee"/>
    <path d="M234 124c0-9 7-16 16-16s16 7 16 16" fill="#4361ee"/>
    {/* Content bars */}
    <rect x="155" y="148" width="190" height="10" rx="5" fill="#d8d0e8"/>
    <rect x="155" y="168" width="140" height="10" rx="5" fill="#d8d0e8"/>
    <rect x="155" y="188" width="170" height="10" rx="5" fill="#d8d0e8"/>
    <rect x="155" y="208" width="120" height="10" rx="5" fill="#d8d0e8"/>

    {/* Shield */}
    <g transform="translate(80, 120)">
      <path d="M80 0L140 25V75C140 115 115 145 80 160C45 145 20 115 20 75V25L80 0Z" fill="url(#shieldGrad)" fillOpacity="0.9"/>
      <path d="M80 8L132 30V75C132 110 110 137 80 150C50 137 28 110 28 75V30L80 8Z" fill="url(#shieldInner)" fillOpacity="0.4"/>
      {/* Lock icon */}
      <rect x="65" y="68" width="30" height="24" rx="4" fill="#fff"/>
      <path d="M72 68V60C72 55 76 52 80 52C84 52 88 55 88 60V68" stroke="#fff" strokeWidth="3" fill="none"/>
      <circle cx="80" cy="79" r="3" fill="#4361ee"/>
    </g>

    {/* Fingerprint icon */}
    <g transform="translate(55, 195)">
      <rect width="50" height="50" rx="10" fill="#fff" fillOpacity="0.8"/>
      <circle cx="25" cy="25" r="8" stroke="#4361ee" strokeWidth="2" fill="none"/>
      <path d="M25 17c-5 0-8 3.5-8 8" stroke="#4361ee" strokeWidth="1.5" fill="none"/>
      <path d="M25 33c5 0 8-3.5 8-8" stroke="#4361ee" strokeWidth="1.5" fill="none"/>
    </g>

    {/* Checkmark badge */}
    <g transform="translate(360, 280)">
      <circle cx="24" cy="24" r="24" fill="#fff" fillOpacity="0.85"/>
      <circle cx="24" cy="24" r="16" fill="#10b981"/>
      <path d="M17 24l5 5 9-9" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </g>

    {/* Connection icon */}
    <g transform="translate(390, 100)">
      <rect width="52" height="52" rx="12" fill="#fff" fillOpacity="0.8"/>
      <circle cx="18" cy="20" r="6" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
      <circle cx="34" cy="32" r="6" stroke="#8b5cf6" strokeWidth="2" fill="none"/>
      <line x1="22" y1="24" x2="30" y2="28" stroke="#8b5cf6" strokeWidth="2"/>
    </g>

    {/* Dashed orbit */}
    <ellipse cx="250" cy="210" rx="200" ry="130" stroke="#c7d2fe" strokeWidth="1.5" strokeDasharray="6 6" fill="none"/>

    <defs>
      <linearGradient id="shieldGrad" x1="80" y1="0" x2="80" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4361ee"/>
        <stop offset="100%" stopColor="#6366f1"/>
      </linearGradient>
      <linearGradient id="shieldInner" x1="80" y1="8" x2="80" y2="150" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff"/>
        <stop offset="100%" stopColor="#c7d2fe"/>
      </linearGradient>
    </defs>
  </svg>
);

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { isAuthorized, setIsAuthorized, setUser, user } = useContext(Context);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/user/login",
        { email, password, role },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );
      toast.success(data.message);
      setEmail("");
      setPassword("");
      setRole("");
      setUser(data.user);
      setIsAuthorized(true);
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  if (isAuthorized) {
    if (user && user.role === "Admin") {
      return <Navigate to="/admin/dashboard" />;
    }
    return <Navigate to="/" />;
  }

  return (
    <section className="login-page">
      {/* Left — Form */}
      <div className="login-left">
        {/* Logo */}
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

        {/* Heading */}
        <h1 className="login-heading">Welcome back 👋</h1>
        <p className="login-subtext">Login to your account and continue your journey</p>

        {/* Form */}
        <form className="login-form" onSubmit={handleLogin}>
          <div className="login-field">
            <label>LOGIN AS</label>
            <div className="login-input-wrap">
              <span className="login-icon-box">
                <FaRegUser />
              </span>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="">Select Role</option>
                <option value="Job Seeker">Job Seeker</option>
                <option value="Employer">Employer</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="login-field">
            <label>EMAIL ADDRESS</label>
            <div className="login-input-wrap">
              <span className="login-icon-box">
                <MdOutlineMailOutline />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="login-field">
            <label>PASSWORD</label>
            <div className="login-input-wrap">
              <span className="login-icon-box">
                <HiOutlineLockClosed />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"} →
          </button>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <Link to="/register" className="login-create-btn">
            <BsPerson className="login-create-icon" />
            Create New Account
          </Link>
        </form>

        {/* Security badge */}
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
          <LoginIllustration />
        </div>

        {/* Feature badges */}
        <div className="login-features">
          <div className="login-feature-item">
            <RiShieldCheckLine />
            <div>
              <strong>Secure Login</strong>
              <p>Your account is protected</p>
            </div>
          </div>
          <span className="login-feature-divider"></span>
          <div className="login-feature-item">
            <RiFlashlightLine />
            <div>
              <strong>Fast Access</strong>
              <p>Quick and easy sign in</p>
            </div>
          </div>
          <span className="login-feature-divider"></span>
          <div className="login-feature-item">
            <BsPerson />
            <div>
              <strong>Personalized</strong>
              <p>Tailored for you</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
