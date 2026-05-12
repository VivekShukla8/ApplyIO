import React, { useContext, useState } from "react";
import { Context } from "../../main";
import { Link, NavLink, useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";
import { GiHamburgerMenu } from "react-icons/gi";
import { AiOutlineClose } from "react-icons/ai";
import { IoNotifications } from "react-icons/io5";
import { RxDashboard } from "react-icons/rx";
import { FiUsers, FiBriefcase, FiUser } from "react-icons/fi";
import { HiOutlineHome } from "react-icons/hi";
import { BsFileEarmarkText, BsPlusCircle, BsCollection } from "react-icons/bs";

const STATUS_COLORS = {
  Applied: "#6b7280",
  "Under Review": "#3b82f6",
  Shortlisted: "#f59e0b",
  Accepted: "#22c55e",
  Rejected: "#ef4444",
};

const Navbar = () => {
  const [show, setShow] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const {
    isAuthorized,
    setIsAuthorized,
    user,
    setUser,
    notifications,
    unreadCount,
    markAllRead,
    clearNotifications,
  } = useContext(Context);
  const navigateTo = useNavigate();

  const handleLogout = async () => {
    try {
      const response = await axiosInstance.get("/user/logout");
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Logged out.");
    } finally {
      setUser({});
      setIsAuthorized(false);
      clearNotifications();
      navigateTo("/login");
    }
  };

  const toggleNotifications = () => {
    setShowNotifications((prev) => !prev);
    if (!showNotifications && unreadCount > 0) {
      markAllRead();
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const isAdmin = user && user.role === "Admin";

  return (
    <nav className={isAuthorized ? "navbarShow" : "navbarHide"}>
      <div className="nav-floating">
        {/* Logo */}
        <Link to={isAdmin ? "/admin/dashboard" : "/"} className="nav-logo">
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

        {/* Nav Links */}
        <div className={`nav-links ${show ? "nav-links-open" : ""}`}>
          {isAdmin ? (
            <>
              <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                <RxDashboard className="nav-link-icon" />
                Dashboard
              </NavLink>
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                <FiUsers className="nav-link-icon" />
                Users
              </NavLink>
              <NavLink to="/admin/jobs" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                <FiBriefcase className="nav-link-icon" />
                Jobs
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)} end>
                <HiOutlineHome className="nav-link-icon" />
                Home
              </NavLink>
              <NavLink to="/job/getall" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                <FiBriefcase className="nav-link-icon" />
                All Jobs
              </NavLink>
              <NavLink to="/applications/me" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                <BsFileEarmarkText className="nav-link-icon" />
                {user && user.role === "Employer" ? "Applications" : "My Apps"}
              </NavLink>
              {user && user.role === "Employer" && (
                <>
                  <NavLink to="/job/post" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                    <BsPlusCircle className="nav-link-icon" />
                    Post Job
                  </NavLink>
                  <NavLink to="/job/me" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setShow(false)}>
                    <BsCollection className="nav-link-icon" />
                    My Jobs
                  </NavLink>
                </>
              )}
            </>
          )}

          {/* Notification Bell — hide for admin */}
          {!isAdmin && (
            <div className="notification-wrapper">
              <button
                className="notification-bell"
                onClick={toggleNotifications}
                aria-label="Notifications"
              >
                <IoNotifications />
                {unreadCount > 0 && (
                  <span className="notification-badge">{unreadCount}</span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                    {notifications.length > 0 && (
                      <button
                        className="clear-all-btn"
                        onClick={() => {
                          clearNotifications();
                          setShowNotifications(false);
                        }}
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <p className="no-notifications">No notifications yet</p>
                    ) : (
                      notifications.slice(0, 10).map((notif, index) => (
                        <div
                          key={index}
                          className="notification-item"
                          style={{
                            borderLeft: `3px solid ${
                              STATUS_COLORS[notif.status] || "#6b7280"
                            }`,
                          }}
                        >
                          <p className="notification-message">{notif.message}</p>
                          <span className="notification-time">
                            {formatTime(notif.timestamp)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profile Avatar */}
          {!isAdmin && (
            <NavLink to="/profile" className="nav-profile-avatar" title="My Profile">
              {user?.name ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : <FiUser />}
            </NavLink>
          )}

          <button className="nav-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* Mobile hamburger */}
        <div className="hamburger" onClick={() => setShow(!show)}>
          {show ? <AiOutlineClose /> : <GiHamburgerMenu />}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
