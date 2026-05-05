import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import axios from "axios";
import toast from "react-hot-toast";
import { Navigate } from "react-router-dom";
import ResumeModal from "./ResumeModal";

const STATUS_COLORS = {
  Applied: "#6b7280", "Under Review": "#3b82f6",
  Shortlisted: "#f59e0b", Accepted: "#22c55e", Rejected: "#ef4444",
};
const GRADE_COLORS = {
  Excellent: "#16a34a", Good: "#22c55e", Average: "#f59e0b", Poor: "#ef4444",
};
const ALLOWED_STATUSES = ["Applied","Under Review","Shortlisted","Accepted","Rejected"];

const StatusBadge = ({ status }) => (
  <span className="status-badge" style={{ backgroundColor: STATUS_COLORS[status] || "#6b7280" }}>
    {status}
  </span>
);

const ScoreBadge = ({ screening }) => {
  if (!screening || !screening.isScreened) {
    if (screening?.screeningError) return <span className="ai-score-badge error">⚠️ Failed</span>;
    return <span className="ai-score-badge pending">⏳ Screening...</span>;
  }
  const color = GRADE_COLORS[screening.grade] || "#6b7280";
  return (
    <div className="ai-score-badge" style={{ borderColor: color }}>
      <span className="ai-score-num" style={{ color }}>{screening.totalScore}</span>
      <span className="ai-score-grade" style={{ color }}>{screening.grade}</span>
    </div>
  );
};

const BreakdownBar = ({ label, score, maxScore, comment }) => {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  const color = pct >= 70 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="breakdown-row">
      <div className="breakdown-label">{label}</div>
      <div className="breakdown-bar-wrap">
        <div className="breakdown-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="breakdown-score">{score}/{maxScore}</span>
      {comment && <p className="breakdown-comment">{comment}</p>}
    </div>
  );
};

const SkillChips = ({ matched = [], missing = [] }) => (
  <div className="skill-chips">
    {matched.map((s, i) => <span key={`m${i}`} className="skill-chip matched">✅ {s}</span>)}
    {missing.map((s, i) => <span key={`x${i}`} className="skill-chip missing">❌ {s}</span>)}
  </div>
);

const MyApplications = () => {
  const { user, isAuthorized } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const endpoint = user?.role === "Employer"
          ? "http://localhost:4000/api/v1/application/employer/getall"
          : "http://localhost:4000/api/v1/application/jobseeker/getall";
        const res = await axios.get(endpoint, { withCredentials: true });
        setApplications(res.data.applications);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch applications.");
      }
    };
    fetchApps();
  }, [isAuthorized, user]);

  if (!isAuthorized) return <Navigate to="/login" />;

  const filtered = applications.filter((app) => {
    const matchStatus = statusFilter === "All" || app.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const job = app.jobId;
    const matchSearch = !q || [job?.title, job?.category, job?.city, job?.country, app.name]
      .some(f => f?.toLowerCase().includes(q));
    return matchStatus && matchSearch;
  });

  const statusCounts = { All: applications.length };
  ALLOWED_STATUSES.forEach(s => { statusCounts[s] = applications.filter(a => a.status === s).length; });

  const deleteApp = async (id) => {
    try {
      const res = await axios.delete(`http://localhost:4000/api/v1/application/delete/${id}`, { withCredentials: true });
      toast.success(res.data.message);
      setApplications(prev => prev.filter(a => a._id !== id));
    } catch (error) { toast.error(error.response?.data?.message || "Failed to delete."); }
  };

  const updateStatus = async (appId, newStatus, oldStatus) => {
    setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: newStatus } : a));
    try {
      const res = await axios.patch(`http://localhost:4000/api/v1/application/${appId}/status`, { status: newStatus }, { withCredentials: true });
      toast.success("Status updated");
      setApplications(prev => prev.map(a => a._id === appId ? res.data.application : a));
    } catch (error) {
      setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: oldStatus } : a));
      toast.error(error.response?.data?.message || "Failed to update.");
    }
  };

  const rescreen = async (appId) => {
    toast("Re-screening...", { icon: "🤖" });
    try {
      const res = await axios.post(`http://localhost:4000/api/v1/application/${appId}/rescreen`, {}, { withCredentials: true });
      toast.success(res.data.message);
      setApplications(prev => prev.map(a => a._id === appId ? res.data.application : a));
    } catch (error) { toast.error(error.response?.data?.message || "Re-screening failed."); }
  };

  // Use backend proxy to avoid Cloudinary 401 on raw PDFs
  const getResumeProxyUrl = (appId) => {
    return `http://localhost:4000/api/v1/application/${appId}/resume`;
  };

  return (
    <section className="my_applications page">
      <div className="container">
        <center>
          <h1>{user?.role === "Employer" ? "Applications From Job Seekers" : "My Applications"}</h1>
        </center>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="search-box">
            <input type="text" placeholder="Search by job, name, city..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <div className="status-filters">
            {["All", ...ALLOWED_STATUSES].map(s => (
              <button key={s}
                className={`filter-btn ${statusFilter === s ? "active" : ""}`}
                onClick={() => setStatusFilter(s)}
                style={statusFilter === s ? { backgroundColor: s === "All" ? "#2d5649" : STATUS_COLORS[s], color: "#fff" } : {}}>
                {s} <span className="filter-count">({statusCounts[s]})</span>
              </button>
            ))}
          </div>
        </div>

        {filtered.length <= 0 ? (
          <div className="no-applications">
            <h4>No Applications Found</h4>
            <p>{statusFilter !== "All" ? `No "${statusFilter}" applications` : searchQuery ? "No matches" : "No applications yet"}</p>
          </div>
        ) : (
          <div className="applications-list">
            {filtered.map(el => user?.role === "Employer"
              ? <EmployerCard key={el._id} el={el} updateStatus={updateStatus} rescreen={rescreen}
                  expanded={expandedId === el._id} toggleExpand={() => setExpandedId(expandedId === el._id ? null : el._id)}
                  openResume={() => { setResumeUrl(getResumeProxyUrl(el._id)); setModalOpen(true); }} />
              : <JobSeekerCard key={el._id} el={el} deleteApp={deleteApp}
                  openResume={() => { setResumeUrl(getResumeProxyUrl(el._id)); setModalOpen(true); }} />
            )}
          </div>
        )}
      </div>
      {modalOpen && <ResumeModal imageUrl={resumeUrl} onClose={() => setModalOpen(false)} />}
    </section>
  );
};

export default MyApplications;

/* ===================== JOB SEEKER CARD ===================== */
const JobSeekerCard = ({ el, deleteApp, openResume }) => {
  const job = el.jobId;
  const ai = el.aiScreening;
  return (
    <div className="application-card">
      <div className="app-card-header">
        <div className="job-info">
          <h3 className="job-title">{job?.title || "Job Unavailable"}</h3>
          <div className="job-meta">
            {job?.category && <span className="meta-tag">{job.category}</span>}
            {job?.city && <span className="meta-tag">{job.city}, {job.country}</span>}
          </div>
        </div>
        <div className="header-badges">
          <ScoreBadge screening={ai} />
          <StatusBadge status={el.status || "Applied"} />
        </div>
      </div>

      {/* AI Score Summary for Job Seeker */}
      {ai?.isScreened && (
        <div className="ai-seeker-summary">
          <div className="ai-seeker-score-row">
            <span>Your Match Score:</span>
            <strong style={{ color: GRADE_COLORS[ai.grade] }}>{ai.totalScore}/100 — {ai.grade}</strong>
          </div>
          <SkillChips matched={ai.matchedSkills} missing={ai.missingSkills} />
          {ai.missingSkills?.length > 0 && (
            <p className="ai-tip">💡 Add <strong>{ai.missingSkills[0]}</strong> to your resume to improve future match scores</p>
          )}
        </div>
      )}
      {ai && !ai.isScreened && !ai.screeningError && (
        <p className="ai-pending">⏳ AI screening in progress...</p>
      )}
      {ai?.screeningError && (
        <p className="ai-error">⚠️ Screening unavailable for this application</p>
      )}

      <div className="app-details-section">
        <div className="applicant-info">
          <p><strong>Applied as:</strong> {el.name}</p>
          <p><strong>Email:</strong> {el.email}</p>
          <p><strong>Phone:</strong> {el.phone}</p>
          {el.createdAt && <p><strong>Applied:</strong> {new Date(el.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>}
        </div>
        <div className="resume-section">
          <button className="view-resume-btn" onClick={openResume}>📄 View Resume</button>
        </div>
      </div>

      <div className="cover-letter-section">
        <p><strong>Cover Letter:</strong></p>
        <p className="cover-letter-text">{el.coverLetter}</p>
      </div>

      <div className="app-card-actions">
        <button className="delete-app-btn" onClick={() => deleteApp(el._id)}>Delete Application</button>
      </div>
    </div>
  );
};

/* ===================== EMPLOYER CARD ===================== */
const EmployerCard = ({ el, updateStatus, rescreen, expanded, toggleExpand, openResume }) => {
  const job = el.jobId;
  const ai = el.aiScreening;
  const currentStatus = el.status || "Applied";

  return (
    <div className="application-card employer-card">
      <div className="app-card-header">
        <div className="job-info">
          <h3 className="job-title">{job?.title || "Job Unavailable"}</h3>
          <p className="applicant-name-line">👤 {el.name} · {el.email}</p>
        </div>
        <div className="header-badges">
          <ScoreBadge screening={ai} />
          <StatusBadge status={currentStatus} />
        </div>
      </div>

      {/* AI Summary Row */}
      {ai?.isScreened && (
        <div className="ai-employer-summary">
          <div className="ai-summary-top">
            <span className="ai-rec-badge" style={{ color: ai.recommendation?.includes("Not") ? "#ef4444" : "#22c55e" }}>
              {ai.recommendation}
            </span>
            {ai.extractedInfo && (
              <span className="ai-extracted-info">
                {ai.extractedInfo.highestDegree} · CGPA: {ai.extractedInfo.cgpa} · {ai.extractedInfo.experienceType}
              </span>
            )}
          </div>
          <p className="ai-summary-text">{ai.summary}</p>
          <SkillChips matched={ai.matchedSkills} missing={ai.missingSkills} />
        </div>
      )}

      {/* Expand for full breakdown */}
      {ai?.isScreened && (
        <button className="expand-btn" onClick={toggleExpand}>
          {expanded ? "▲ Hide Details" : "▼ View Full AI Breakdown"}
        </button>
      )}

      {expanded && ai?.isScreened && (
        <div className="ai-full-breakdown">
          {ai.breakdown && (
            <div className="breakdown-section">
              <h4>Score Breakdown</h4>
              <BreakdownBar label="Skills" {...ai.breakdown.skills} />
              <BreakdownBar label="Experience" {...ai.breakdown.experience} />
              <BreakdownBar label="Projects" {...ai.breakdown.projects} />
              <BreakdownBar label="Academics" {...ai.breakdown.academics} />
              <BreakdownBar label="Certifications" {...ai.breakdown.certifications} />
            </div>
          )}
          <div className="strengths-weaknesses">
            {ai.strengths?.length > 0 && (
              <div><h4>💪 Strengths</h4>
                {ai.strengths.map((s, i) => <p key={i}>• {s}</p>)}
              </div>
            )}
            {ai.weaknesses?.length > 0 && (
              <div><h4>⚠️ Weaknesses</h4>
                {ai.weaknesses.map((w, i) => <p key={i}>• {w}</p>)}
              </div>
            )}
          </div>
          {ai.screenedAt && (
            <p className="screened-at">Screened: {new Date(ai.screenedAt).toLocaleString()}</p>
          )}
        </div>
      )}

      {/* Rescreen button for failed screenings */}
      {ai && (!ai.isScreened || ai.screeningError) && (
        <div className="rescreen-row">
          <p className="ai-error">{ai.screeningError || "Screening pending..."}</p>
          <button className="rescreen-btn" onClick={() => rescreen(el._id)}>🔄 Re-screen</button>
        </div>
      )}

      {/* Cover Letter + Resume */}
      <div className="app-details-section">
        <div className="applicant-info">
          <p><strong>Phone:</strong> {el.phone}</p>
          <p><strong>Address:</strong> {el.address}</p>
          {el.createdAt && <p><strong>Applied:</strong> {new Date(el.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>}
        </div>
        <div className="resume-section">
          <button className="view-resume-btn" onClick={openResume}>📄 View Resume</button>
        </div>
      </div>

      <div className="cover-letter-section">
        <p><strong>Cover Letter:</strong></p>
        <p className="cover-letter-text">{el.coverLetter}</p>
      </div>

      {/* Status Update */}
      <div className="status-update-row">
        <label htmlFor={`status-${el._id}`}>Update Status:</label>
        <select id={`status-${el._id}`} value={currentStatus}
          onChange={e => updateStatus(el._id, e.target.value, currentStatus)}
          className="status-select" style={{ borderLeft: `4px solid ${STATUS_COLORS[currentStatus]}` }}>
          {ALLOWED_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
};
