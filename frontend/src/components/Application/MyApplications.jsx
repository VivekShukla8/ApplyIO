import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";
import { Navigate } from "react-router-dom";
import ResumeModal from "./ResumeModal";
import {
  FiSearch,
  FiFileText,
  FiEye,
  FiChevronLeft,
  FiChevronRight,
  FiCalendar,
  FiMail,
  FiPhone,
  FiMapPin,
  FiMoreVertical,
  FiRefreshCw,
  FiTrash2,
  FiStar,
  FiArrowRight,
} from "react-icons/fi";

const STATUS_COLORS = {
  Applied: "#6b7280",
  "Under Review": "#3b82f6",
  Shortlisted: "#f59e0b",
  Accepted: "#22c55e",
  Rejected: "#ef4444",
};
const STATUS_BG = {
  Applied: "#f3f4f6",
  "Under Review": "#eff6ff",
  Shortlisted: "#fffbeb",
  Accepted: "#f0fdf4",
  Rejected: "#fef2f2",
};
const GRADE_COLORS = {
  Excellent: "#16a34a",
  Good: "#22c55e",
  Average: "#f59e0b",
  Poor: "#ef4444",
};
const GRADE_LABEL = {
  Excellent: "Excellent Match",
  Good: "Good Match",
  Average: "Average Match",
  Poor: "Weak Match",
};
const ALLOWED_STATUSES = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Accepted",
  "Rejected",
];
const ITEMS_PER_PAGE = 10;

const MyApplications = () => {
  const { user, isAuthorized } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [menuOpenId, setMenuOpenId] = useState(null);

  // Custom dismissible error toast with OK button
  const showDismissibleError = (message) => {
    toast(
      (t) => (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", alignItems: "center", textAlign: "center" }}>
          <span style={{ fontSize: "28px" }}>⚠️</span>
          <p style={{ margin: 0, fontSize: "14px", fontWeight: 500, color: "#1a1a1a", lineHeight: 1.5 }}>
            {message}
          </p>
          <button
            onClick={() => toast.dismiss(t.id)}
            style={{
              marginTop: "4px",
              padding: "8px 28px",
              fontSize: "13px",
              fontWeight: 700,
              background: "#4361ee",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            OK
          </button>
        </div>
      ),
      {
        duration: Infinity,
        style: {
          maxWidth: "400px",
          padding: "20px 24px",
          borderRadius: "14px",
          background: "#fff",
          border: "1px solid #e5e7eb",
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        },
      }
    );
  };

  useEffect(() => {
    const fetchApps = async () => {
      setLoading(true);
      try {
        const endpoint =
          user?.role === "Employer"
            ? "/application/employer/getall"
            : "/application/jobseeker/getall";
        const res = await axiosInstance.get(endpoint);
        setApplications(res.data.applications);
      } catch (error) {
        showDismissibleError(
          error.response?.data?.message || "Failed to fetch applications."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [isAuthorized, user]);

  if (!isAuthorized) return <Navigate to="/login" />;

  // ─── Filter + Sort ────────────────────────────
  const filtered = applications
    .filter((app) => {
      const matchStatus =
        statusFilter === "All" || app.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const job = app.jobId;
      const ai = app.aiScreening;
      const matchSearch =
        !q ||
        [
          job?.title,
          job?.category,
          job?.city,
          job?.country,
          app.name,
          app.email,
          ...(ai?.matchedSkills || []),
        ].some((f) => f?.toLowerCase().includes(q));
      return matchStatus && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "newest")
        return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest")
        return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "score") {
        const sa = a.aiScreening?.totalScore || 0;
        const sb = b.aiScreening?.totalScore || 0;
        return sb - sa;
      }
      return 0;
    });

  const statusCounts = { All: applications.length };
  ALLOWED_STATUSES.forEach((s) => {
    statusCounts[s] = applications.filter((a) => a.status === s).length;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedApps = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchQuery, sortBy]);

  // ─── Actions ──────────────────────────────────
  const deleteApp = async (id) => {
    try {
      const res = await axiosInstance.delete(`/application/delete/${id}`);
      toast.success(res.data.message);
      setApplications((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      showDismissibleError(error.response?.data?.message || "Failed to delete.");
    }
  };

  const updateStatus = async (appId, newStatus, oldStatus) => {
    setApplications((prev) =>
      prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
    );
    try {
      const res = await axiosInstance.patch(`/application/${appId}/status`, {
        status: newStatus,
      });
      toast.success("Status updated");
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? res.data.application : a))
      );
    } catch (error) {
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: oldStatus } : a))
      );
      showDismissibleError(error.response?.data?.message || "Failed to update.");
    }
  };

  const rescreen = async (appId) => {
    toast("Re-screening...", { icon: "🤖" });
    try {
      const res = await axiosInstance.post(
        `/application/${appId}/rescreen`,
        {}
      );
      toast.success(res.data.message);
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? res.data.application : a))
      );
    } catch (error) {
      showDismissibleError(
        error.response?.data?.message || "AI screening failed. Please try again."
      );
    }
  };

  const getResumeProxyUrl = (appId) => {
    return `${import.meta.env.VITE_API_URL}/application/${appId}/resume`;
  };

  const isEmployer = user?.role === "Employer";

  // ─── Render ───────────────────────────────────
  return (
    <section className="appsdash-page">
      <div className="postjob-bg-circle postjob-bg-circle-1"></div>
      <div className="postjob-bg-circle postjob-bg-circle-2"></div>

      <div className="appsdash-container">
        {/* Header */}
        <div className="appsdash-header">
          <div>
            <h1 className="appsdash-title">Applications Dashboard</h1>
            <p className="appsdash-subtitle">
              Track and manage all job applications in one place
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        {isEmployer && (
          <div className="appsdash-stats">
            <StatCard
              icon="📋"
              color="#4361ee"
              bg="#e0e7ff"
              count={statusCounts.All}
              label="Total Applications"
              sub="All time"
            />
            <StatCard
              icon="📝"
              color="#3b82f6"
              bg="#dbeafe"
              count={statusCounts["Under Review"]}
              label="Under Review"
              sub="Reviewing now"
            />
            <StatCard
              icon="⭐"
              color="#f59e0b"
              bg="#fef3c7"
              count={statusCounts.Shortlisted}
              label="Shortlisted"
              sub="Strong matches"
            />
            <StatCard
              icon="✅"
              color="#22c55e"
              bg="#dcfce7"
              count={statusCounts.Accepted}
              label="Accepted"
              sub="Hired"
            />
            <StatCard
              icon="❌"
              color="#ef4444"
              bg="#fee2e2"
              count={statusCounts.Rejected}
              label="Rejected"
              sub="Not a match"
            />
          </div>
        )}

        {/* Filters Bar */}
        <div className="appsdash-filters">
          <div className="appsdash-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search by name, skills, job title, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="appsdash-tabs">
            {["All", ...ALLOWED_STATUSES].map((s) => (
              <button
                key={s}
                className={`appsdash-tab ${statusFilter === s ? "appsdash-tab-active" : ""}`}
                onClick={() => setStatusFilter(s)}
              >
                {s} ({statusCounts[s]})
              </button>
            ))}
          </div>
          {isEmployer && (
            <select
              className="appsdash-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort by: Newest</option>
              <option value="oldest">Sort by: Oldest</option>
              <option value="score">Sort by: AI Score</option>
            </select>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="appsdash-loading">
            <div className="profile-spinner"></div>
            <p>Loading applications...</p>
          </div>
        ) : paginatedApps.length === 0 ? (
          <div className="appsdash-empty">
            <h3>No Applications Found</h3>
            <p>
              {statusFilter !== "All"
                ? `No "${statusFilter}" applications`
                : searchQuery
                  ? "No matches for your search"
                  : "No applications yet"}
            </p>
          </div>
        ) : (
          <div className="appsdash-list">
            {paginatedApps.map((el) =>
              isEmployer ? (
                <EmployerCard
                  key={el._id}
                  el={el}
                  updateStatus={updateStatus}
                  rescreen={rescreen}
                  expanded={expandedId === el._id}
                  toggleExpand={() =>
                    setExpandedId(expandedId === el._id ? null : el._id)
                  }
                  openResume={() => {
                    setResumeUrl(getResumeProxyUrl(el._id));
                    setModalOpen(true);
                  }}
                  menuOpenId={menuOpenId}
                  setMenuOpenId={setMenuOpenId}
                />
              ) : (
                <JobSeekerCard
                  key={el._id}
                  el={el}
                  deleteApp={deleteApp}
                  openResume={() => {
                    setResumeUrl(getResumeProxyUrl(el._id));
                    setModalOpen(true);
                  }}
                />
              )
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="myjobs-pagination">
            <span className="myjobs-page-info">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
              {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of{" "}
              {filtered.length} applications
            </span>
            <div className="myjobs-page-btns">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                <FiChevronLeft />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className={p === currentPage ? "myjobs-page-active" : ""}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <ResumeModal
          imageUrl={resumeUrl}
          onClose={() => setModalOpen(false)}
        />
      )}
    </section>
  );
};

export default MyApplications;

/* ─── Stat Card Component ────────────────────── */
const StatCard = ({ icon, color, bg, count, label, sub }) => (
  <div className="appsdash-stat-card">
    <div className="appsdash-stat-icon" style={{ background: bg, color }}>
      <span>{icon}</span>
    </div>
    <div>
      <p className="appsdash-stat-label">{label}</p>
      <h3 className="appsdash-stat-count">{count}</h3>
      <span className="appsdash-stat-sub">{sub}</span>
    </div>
  </div>
);

/* ─── AI Score Ring ──────────────────────────── */
const ScoreRing = ({ score, grade }) => {
  const color = GRADE_COLORS[grade] || "#6b7280";
  const pct = score || 0;
  const circumference = 2 * Math.PI * 38;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="appsdash-score-ring">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r="38"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="4"
        />
        <circle
          cx="40"
          cy="40"
          r="38"
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="appsdash-score-text">
        <span className="appsdash-score-num" style={{ color }}>
          {score}
        </span>
        <span className="appsdash-score-denom">/100</span>
      </div>
    </div>
  );
};

/* ─── Skill Chip ─────────────────────────────── */
const SkillChips = ({ skills = [], max = 7 }) => {
  const [showAll, setShowAll] = useState(false);
  const displayed = showAll ? skills : skills.slice(0, max);
  const extra = skills.length - max;
  return (
    <div className="appsdash-skills">
      {displayed.map((s, i) => (
        <span key={i} className="appsdash-skill-tag">
          {s}
        </span>
      ))}
      {extra > 0 && !showAll && (
        <span
          className="appsdash-skill-tag appsdash-skill-more"
          onClick={() => setShowAll(true)}
          style={{ cursor: "pointer" }}
        >
          +{extra} more
        </span>
      )}
      {showAll && extra > 0 && (
        <span
          className="appsdash-skill-tag appsdash-skill-more"
          onClick={() => setShowAll(false)}
          style={{ cursor: "pointer" }}
        >
          Show less
        </span>
      )}
    </div>
  );
};

/* ─── Breakdown Bar ──────────────────────────── */
const BreakdownBar = ({ label, score, maxScore, comment }) => {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  const color = pct >= 70 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="breakdown-row">
      <div className="breakdown-label">{label}</div>
      <div className="breakdown-bar-wrap">
        <div
          className="breakdown-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="breakdown-score">
        {score}/{maxScore}
      </span>
      {comment && <p className="breakdown-comment">{comment}</p>}
    </div>
  );
};

/* ═══════════════════════════════════════════════
   EMPLOYER CARD
   ═══════════════════════════════════════════════ */
const EmployerCard = ({
  el,
  updateStatus,
  rescreen,
  expanded,
  toggleExpand,
  openResume,
  menuOpenId,
  setMenuOpenId,
}) => {
  const job = el.jobId;
  const ai = el.aiScreening;
  const currentStatus = el.status || "Applied";
  const initials = el.name
    ? el.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "?";
  const isMenuOpen = menuOpenId === el._id;

  return (
    <div className="appsdash-card">
      <div className="appsdash-card-body">
        {/* Left: Avatar + Applicant Info */}
        <div className="appsdash-card-left">
          <div className="appsdash-avatar">
            <span>{initials}</span>
            <div className="appsdash-avatar-dot"></div>
          </div>
          <div className="appsdash-applicant-info">
            <h3 className="appsdash-name">{el.name}</h3>
            <p className="appsdash-jobtitle">
              {job?.title || "Job Unavailable"}
            </p>
            <div className="appsdash-meta-row">
              <span>
                <FiMail /> {el.email}
              </span>
              <span>
                <FiPhone /> {el.phone}
              </span>
              {job?.city && (
                <span>
                  <FiMapPin /> {job.city}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: AI Score */}
        <div className="appsdash-card-center">
          {ai?.isScreened ? (
            <>
              <ScoreRing score={ai.totalScore} grade={ai.grade} />
              <div className="appsdash-match-info">
                <p
                  className="appsdash-match-label"
                  style={{ color: GRADE_COLORS[ai.grade] }}
                >
                  {GRADE_LABEL[ai.grade] || "Match"}
                </p>
                <p className="appsdash-match-summary">
                  {ai.summary?.substring(0, 100)}
                  {ai.summary?.length > 100 ? "..." : ""}
                </p>
              </div>
            </>
          ) : ai?.screeningError ? (
            <div className="appsdash-screening-pending">
              <span>⚠️ Screening Failed</span>
              <button
                className="appsdash-rescreen-btn"
                onClick={() => rescreen(el._id)}
              >
                <FiRefreshCw /> Re-screen
              </button>
            </div>
          ) : (
            <div className="appsdash-screening-pending">
              <span>⏳ AI Screening...</span>
            </div>
          )}
        </div>

        {/* Right: Status + Date + Actions */}
        <div className="appsdash-card-right">
          <div
            className="appsdash-status-badge"
            style={{
              background: STATUS_BG[currentStatus],
              color: STATUS_COLORS[currentStatus],
            }}
          >
            {currentStatus}
          </div>
          <div className="appsdash-applied-date">
            <FiCalendar />
            <span>Applied on</span>
            <strong>
              {el.createdAt
                ? new Date(el.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—"}
            </strong>
          </div>
          <button className="appsdash-resume-btn" onClick={openResume}>
            <FiFileText /> View Resume
          </button>
          <button className="appsdash-details-btn" onClick={toggleExpand}>
            <FiEye /> {expanded ? "Hide Details" : "View Details"}
          </button>
          <div className="appsdash-more-wrap">
            <button
              className="appsdash-more-btn"
              onClick={() => setMenuOpenId(isMenuOpen ? null : el._id)}
            >
              <FiMoreVertical />
            </button>
            {isMenuOpen && (
              <div className="appsdash-more-menu">
                <label>Update Status:</label>
                <select
                  value={currentStatus}
                  onChange={(e) => {
                    updateStatus(el._id, e.target.value, currentStatus);
                    setMenuOpenId(null);
                  }}
                >
                  {ALLOWED_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {ai?.isScreened && (
                  <button onClick={() => { rescreen(el._id); setMenuOpenId(null); }}>
                    <FiRefreshCw /> Re-screen
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Recommendation Row */}
      {ai?.isScreened && (
        <div className="appsdash-ai-row">
          <div className="appsdash-rec-section">
            <div className="appsdash-rec-badge">
              <FiStar /> AI Recommendation
            </div>
            <p className="appsdash-rec-text">
              {expanded ? ai.summary : (
                <>{ai.summary?.substring(0, 150)}{ai.summary?.length > 150 ? "..." : ""}</>
              )}
            </p>
            <button className="appsdash-breakdown-link" onClick={toggleExpand}>
              {expanded ? "Hide Breakdown" : "View Full Breakdown"}{" "}
              <FiArrowRight />
            </button>
          </div>
          <div className="appsdash-skills-section">
            <p className="appsdash-skills-label">Top Skills</p>
            <SkillChips skills={ai.matchedSkills || []} />
          </div>
        </div>
      )}

      {/* Expanded Breakdown */}
      {expanded && (
        <div className="appsdash-expanded">
          {ai?.isScreened && ai.breakdown && (
            <div className="appsdash-breakdown-grid">
              <BreakdownBar label="Skills" {...ai.breakdown.skills} />
              <BreakdownBar label="Experience" {...ai.breakdown.experience} />
              <BreakdownBar label="Projects" {...ai.breakdown.projects} />
              <BreakdownBar label="Academics" {...ai.breakdown.academics} />
              <BreakdownBar
                label="Certifications"
                {...ai.breakdown.certifications}
              />
            </div>
          )}
          {ai?.isScreened && (
            <div className="appsdash-strengths-row">
              {ai.strengths?.length > 0 && (
                <div className="appsdash-str-col">
                  <h4>💪 Strengths</h4>
                  {ai.strengths.map((s, i) => (
                    <p key={i}>• {s}</p>
                  ))}
                </div>
              )}
              {ai.weaknesses?.length > 0 && (
                <div className="appsdash-str-col">
                  <h4>⚠️ Areas to Improve</h4>
                  {ai.weaknesses.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cover Letter + Contact */}
          <div className="appsdash-extra-info">
            <div>
              <strong>Address:</strong> {el.address}
            </div>
            <div>
              <strong>Cover Letter:</strong>
              <p className="appsdash-cover-letter">{el.coverLetter}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════
   JOB SEEKER CARD
   ═══════════════════════════════════════════════ */
const JobSeekerCard = ({ el, deleteApp, openResume }) => {
  const job = el.jobId;
  return (
    <div className="appsdash-card appsdash-seeker-card">
      <div className="appsdash-card-body">
        <div className="appsdash-card-left">
          <div className="appsdash-applicant-info">
            <h3 className="appsdash-name">{job?.title || "Job Unavailable"}</h3>
            <div className="appsdash-meta-row">
              {job?.category && <span>{job.category}</span>}
              {job?.city && (
                <span>
                  <FiMapPin /> {job.city}, {job.country}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="appsdash-card-right">
          <div
            className="appsdash-status-badge"
            style={{
              background: STATUS_BG[el.status] || "#f3f4f6",
              color: STATUS_COLORS[el.status] || "#6b7280",
            }}
          >
            {el.status || "Applied"}
          </div>
          <div className="appsdash-applied-date">
            <FiCalendar />
            <strong>
              {el.createdAt
                ? new Date(el.createdAt).toLocaleDateString("en-IN", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—"}
            </strong>
          </div>
          <button className="appsdash-resume-btn" onClick={openResume}>
            <FiFileText /> View Resume
          </button>
          <button
            className="appsdash-delete-btn"
            onClick={() => deleteApp(el._id)}
          >
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>
      <div className="appsdash-seeker-details">
        <p>
          <strong>Applied as:</strong> {el.name} · {el.email} · {el.phone}
        </p>
        {el.coverLetter && (
          <p className="appsdash-cover-letter">{el.coverLetter}</p>
        )}
      </div>
    </div>
  );
};
