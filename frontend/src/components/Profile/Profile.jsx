import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import { Navigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";
import {
  FiEdit2,
  FiSave,
  FiX,
  FiMonitor,
  FiSmartphone,
  FiLogOut,
  FiShield,
  FiUser,
  FiMail,
  FiPhone,
  FiBriefcase,
  FiCalendar,
  FiGlobe,
} from "react-icons/fi";

const Profile = () => {
  const { isAuthorized, user, setUser } = useContext(Context);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    if (isAuthorized) {
      fetchSessions();
    }
  }, [isAuthorized]);

  const fetchSessions = async () => {
    try {
      setLoadingSessions(true);
      const { data } = await axiosInstance.get("/user/sessions");
      setSessions(data.sessions);
    } catch (err) {
      console.error("Failed to fetch sessions");
    } finally {
      setLoadingSessions(false);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const { data } = await axiosInstance.put("/user/update-profile", {
        name,
        phone,
      });
      setUser(data.user);
      toast.success(data.message);
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoteLogout = async (sessionId) => {
    try {
      const { data } = await axiosInstance.delete(
        `/user/sessions/${sessionId}`
      );
      toast.success(data.message);
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to logout device");
    }
  };

  const cancelEdit = () => {
    setName(user.name || "");
    setPhone(user.phone || "");
    setEditing(false);
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatLastActive = (dateStr) => {
    if (!dateStr) return "Unknown";
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 2) return "Active now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getRoleBadgeClass = (role) => {
    if (role === "Employer") return "profile-badge profile-badge-employer";
    if (role === "Admin") return "profile-badge profile-badge-admin";
    return "profile-badge profile-badge-seeker";
  };

  if (!isAuthorized) return <Navigate to="/login" />;

  return (
    <section className="profile-page">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-header-bg"></div>
        <div className="profile-header-content">
          <div className="profile-avatar">
            <span>{getInitials(user?.name)}</span>
          </div>
          <div className="profile-header-info">
            <h1 className="profile-name">{user?.name}</h1>
            <span className={getRoleBadgeClass(user?.role)}>
              {user?.role}
            </span>
            <p className="profile-member-since">
              <FiCalendar /> Member since {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        {/* Personal Info Card */}
        <div className="profile-card">
          <div className="profile-card-header">
            <h2>
              <FiUser className="profile-card-icon" />
              Personal Information
            </h2>
            {!editing ? (
              <button
                className="profile-edit-btn"
                onClick={() => setEditing(true)}
              >
                <FiEdit2 /> Edit
              </button>
            ) : (
              <div className="profile-edit-actions">
                <button
                  className="profile-save-btn"
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                >
                  <FiSave /> {savingProfile ? "Saving..." : "Save"}
                </button>
                <button className="profile-cancel-btn" onClick={cancelEdit}>
                  <FiX /> Cancel
                </button>
              </div>
            )}
          </div>

          <div className="profile-info-grid">
            <div className="profile-info-item">
              <label>
                <FiUser /> Full Name
              </label>
              {editing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="profile-input"
                  placeholder="Enter your name"
                />
              ) : (
                <p>{user?.name}</p>
              )}
            </div>

            <div className="profile-info-item">
              <label>
                <FiMail /> Email Address
              </label>
              <p className="profile-readonly">{user?.email}</p>
            </div>

            <div className="profile-info-item">
              <label>
                <FiPhone /> Phone Number
              </label>
              {editing ? (
                <input
                  type="number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="profile-input"
                  placeholder="Enter phone number"
                />
              ) : (
                <p>{user?.phone}</p>
              )}
            </div>

            <div className="profile-info-item">
              <label>
                <FiBriefcase /> Role
              </label>
              <p className="profile-readonly">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Active Sessions Card */}
        <div className="profile-card">
          <div className="profile-card-header">
            <h2>
              <FiShield className="profile-card-icon" />
              Active Sessions
            </h2>
            <span className="profile-session-count">
              {sessions.length} / 2 devices
            </span>
          </div>

          <p className="profile-session-subtitle">
            You can be logged in on up to 1 desktop and 1 mobile device at a
            time.
          </p>

          {loadingSessions ? (
            <div className="profile-sessions-loading">
              <div className="profile-spinner"></div>
              <p>Loading sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            <p className="profile-no-sessions">No active sessions found.</p>
          ) : (
            <div className="profile-sessions-list">
              {sessions.map((session) => (
                <div
                  key={session.sessionId}
                  className={`profile-session-card ${
                    session.isCurrent ? "profile-session-current" : ""
                  }`}
                >
                  <div className="profile-session-icon">
                    {session.deviceType === "desktop" ? (
                      <FiMonitor />
                    ) : (
                      <FiSmartphone />
                    )}
                  </div>

                  <div className="profile-session-info">
                    <div className="profile-session-top">
                      <h4>
                        {session.browser} · {session.os}
                        {session.isCurrent && (
                          <span className="profile-current-tag">
                            This device
                          </span>
                        )}
                      </h4>
                    </div>
                    <div className="profile-session-meta">
                      <span>
                        <FiGlobe /> {session.ip}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          session.isCurrent
                            ? "profile-active-dot"
                            : ""
                        }
                      >
                        {session.isCurrent
                          ? "🟢 Active now"
                          : formatLastActive(session.lastActive)}
                      </span>
                    </div>
                    <p className="profile-session-login-time">
                      Logged in: {formatDate(session.createdAt)}
                    </p>
                  </div>

                  {!session.isCurrent && (
                    <button
                      className="profile-session-logout-btn"
                      onClick={() => handleRemoteLogout(session.sessionId)}
                      title="Logout this device"
                    >
                      <FiLogOut />
                      Logout
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Security Info Card */}
        <div className="profile-card profile-security-card">
          <div className="profile-card-header">
            <h2>
              <FiShield className="profile-card-icon" />
              Account Security
            </h2>
          </div>
          <div className="profile-security-grid">
            <div className="profile-security-item">
              <div className="profile-security-icon profile-security-green">
                ✓
              </div>
              <div>
                <h4>Encrypted Authentication</h4>
                <p>
                  Your sessions use rotating access & refresh tokens with
                  HttpOnly cookies for maximum security.
                </p>
              </div>
            </div>
            <div className="profile-security-item">
              <div className="profile-security-icon profile-security-green">
                ✓
              </div>
              <div>
                <h4>Device Limit Active</h4>
                <p>
                  Only 1 desktop and 1 mobile device can be logged in at a time.
                  New logins auto-replace old sessions.
                </p>
              </div>
            </div>
            <div className="profile-security-item">
              <div className="profile-security-icon profile-security-green">
                ✓
              </div>
              <div>
                <h4>Token Theft Protection</h4>
                <p>
                  If token reuse is detected, all sessions are immediately
                  invalidated for your safety.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
