import React, { useContext, useEffect, useState, useRef, useCallback } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { Link, Navigate } from "react-router-dom";
import { Context } from "../../main";
import { useDebounce } from "../../hooks/useDebounce";
import Pagination from "./Pagination";
import {
  FiFilter,
  FiMapPin,
  FiDollarSign,
  FiChevronDown,
  FiChevronUp,
  FiBriefcase,
} from "react-icons/fi";

/* Category icon + color mapping */
const CATEGORY_META = {
  "Data Analyst": { icon: "📊", color: "#4361ee" },
  "Data Science": { icon: "🧪", color: "#7c3aed" },
  "Frontend Web Development": { icon: "⟨/⟩", color: "#06b6d4" },
  "Full Stack Development": { icon: "⚡", color: "#f59e0b" },
  "Mobile App Development": { icon: "📱", color: "#ef4444" },
  "Backend Development": { icon: "🖥️", color: "#10b981" },
  "MERN STACK Development": { icon: "🔷", color: "#3b82f6" },
  "Account and Finance": { icon: "💰", color: "#ec4899" },
  "Artificial Intelligence": { icon: "🤖", color: "#8b5cf6" },
  "Graphic Design": { icon: "🎨", color: "#f97316" },
  "Machine Learning": { icon: "🧠", color: "#14b8a6" },
  "Video Animation": { icon: "🎬", color: "#6366f1" },
};

const DEFAULT_META = { icon: "💼", color: "#64748b" };

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  // Resizable sidebar
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const isResizing = useRef(false);
  const sidebarRef = useRef(null);

  // Meta data for dropdowns
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);

  const { isAuthorized } = useContext(Context);

  const debouncedSearch = useDebounce(search, 400);

  // Fetch meta data on mount
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await axiosInstance.get(
          "/job/meta"
        );
        setCategories(res.data.categories || []);
        setLocations(res.data.locations || []);
      } catch (err) {
        console.error("Failed to fetch job meta:", err);
      }
    };
    fetchMeta();
  }, []);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, category, location, salaryMin, salaryMax]);

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.append("search", debouncedSearch);
        if (category) params.append("category", category);
        if (location) params.append("location", location);
        if (salaryMin) params.append("salaryMin", salaryMin);
        if (salaryMax) params.append("salaryMax", salaryMax);
        params.append("page", currentPage);
        params.append("limit", 10);

        const res = await axiosInstance.get(
          `/job/getall?${params.toString()}`
        );
        setJobs(res.data.jobs || []);
        setTotalJobs(res.data.totalJobs || 0);
        setTotalPages(res.data.totalPages || 0);
      } catch (err) {
        setError("Failed to fetch jobs. Please try again.");
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [debouncedSearch, category, location, salaryMin, salaryMax, currentPage]);

  const handleClearAll = () => {
    setSearch("");
    setCategory("");
    setLocation("");
    setSalaryMin("");
    setSalaryMax("");
    setCurrentPage(1);
  };

  const activeFilterCount = [category, location, salaryMin, salaryMax].filter(
    Boolean
  ).length;

  const formatSalary = (job) => {
    if (job.fixedSalary) return `₹ ${job.fixedSalary.toLocaleString()}`;
    if (job.salaryFrom && job.salaryTo)
      return `₹ ${job.salaryFrom.toLocaleString()} – ₹ ${job.salaryTo.toLocaleString()}`;
    return null;
  };

  const timeAgo = (date) => {
    if (!date) return "";
    const now = new Date();
    const posted = new Date(date);
    const days = Math.floor((now - posted) / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return `${Math.floor(days / 30)}mo ago`;
  };

  if (!isAuthorized) {
    return <Navigate to="/login" />;
  }

  // Sidebar resize handlers
  const handleMouseDown = (e) => {
    isResizing.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    e.preventDefault();
  };

  const handleMouseMove = useCallback((e) => {
    if (!isResizing.current) return;
    const newWidth = Math.min(400, Math.max(180, e.clientX));
    setSidebarWidth(newWidth);
  }, []);

  const handleMouseUp = useCallback(() => {
    isResizing.current = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 5);

  return (
    <div className="jb-page">
      {/* Mobile filter toggle */}
      <button
        className="jb-filter-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <span className="jb-filter-icon">⚙</span>
        Filters
        {activeFilterCount > 0 && (
          <span className="jb-filter-count">{activeFilterCount}</span>
        )}
      </button>

      {/* Sidebar Overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="jb-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar — Filters */}
      <aside
        className={`jb-sidebar ${sidebarOpen ? "open" : ""}`}
        ref={sidebarRef}
        style={{ width: sidebarWidth, minWidth: sidebarWidth }}
      >
        <div className="jb-sidebar-inner">
          {/* Header */}
          <div className="jb-sidebar-header">
            <div className="jb-sidebar-title">
              <FiFilter className="jb-filter-title-icon" />
              <h3>Filters</h3>
            </div>
            {activeFilterCount > 0 && (
              <button className="jb-clear-link" onClick={handleClearAll}>
                Reset
              </button>
            )}
          </div>

          {/* Category */}
          <div className="jb-filter-group">
            <label className="jb-filter-label">
              <FiBriefcase className="jb-label-icon" style={{ color: "#f59e0b" }} />
              CATEGORY
            </label>
            <div className="jb-chip-list">
              {visibleCategories.map((cat) => {
                const meta = CATEGORY_META[cat] || DEFAULT_META;
                return (
                  <button
                    key={cat}
                    className={`jb-chip ${category === cat ? "active" : ""}`}
                    onClick={() => setCategory(category === cat ? "" : cat)}
                    style={
                      category === cat
                        ? { borderColor: meta.color, background: `${meta.color}12`, color: meta.color }
                        : {}
                    }
                  >
                    <span className="jb-chip-icon">{meta.icon}</span>
                    {cat}
                  </button>
                );
              })}
            </div>
            {categories.length > 5 && (
              <button
                className="jb-show-more"
                onClick={() => setShowAllCategories(!showAllCategories)}
              >
                {showAllCategories ? (
                  <>Show less <FiChevronUp /></>
                ) : (
                  <>Show more <FiChevronDown /></>
                )}
              </button>
            )}
          </div>

          {/* Location */}
          <div className="jb-filter-group">
            <label className="jb-filter-label">
              <FiMapPin className="jb-label-icon" style={{ color: "#ef4444" }} />
              LOCATION
            </label>
            <div className="jb-select-wrap">
              <select
                className="jb-select"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="">Any location</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <FiChevronDown className="jb-select-arrow" />
            </div>
          </div>

          {/* Salary */}
          <div className="jb-filter-group">
            <label className="jb-filter-label">
              <FiDollarSign className="jb-label-icon" style={{ color: "#10b981" }} />
              SALARY RANGE
            </label>
            <div className="jb-salary-row">
              <input
                type="number"
                placeholder="Min"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                className="jb-salary-input"
              />
              <span className="jb-salary-dash">—</span>
              <input
                type="number"
                placeholder="Max"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                className="jb-salary-input"
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Drag handle for resizing */}
      <div className="jb-resize-handle" onMouseDown={handleMouseDown}>
        <div className="jb-resize-grip"></div>
      </div>

      {/* Main Content */}
      <main className="jb-main">
        {/* Search Bar */}
        <div className="jb-search-bar">
          <span className="jb-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search jobs by title, company, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="jb-search-input"
          />
          {search && (
            <button
              className="jb-search-clear"
              onClick={() => setSearch("")}
            >
              ✕
            </button>
          )}
        </div>

        {/* Results info */}
        <div className="jb-results-info">
          <p>
            <strong>{totalJobs}</strong> job
            {totalJobs !== 1 ? "s" : ""} found
            {(debouncedSearch || category || location) && (
              <span className="jb-results-filters">
                {debouncedSearch && (
                  <span className="jb-active-tag">
                    "{debouncedSearch}"
                    <button onClick={() => setSearch("")}>×</button>
                  </span>
                )}
                {category && (
                  <span className="jb-active-tag">
                    {category}
                    <button onClick={() => setCategory("")}>×</button>
                  </span>
                )}
                {location && (
                  <span className="jb-active-tag">
                    {location}
                    <button onClick={() => setLocation("")}>×</button>
                  </span>
                )}
              </span>
            )}
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="jb-loading">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="jb-skeleton-card">
                <div className="jb-skeleton-line w60"></div>
                <div className="jb-skeleton-line w40"></div>
                <div className="jb-skeleton-line w80"></div>
                <div className="jb-skeleton-line w30"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="jb-empty-state">
            <span className="jb-empty-icon">⚠️</span>
            <h3>{error}</h3>
            <button className="jb-retry-btn" onClick={() => setCurrentPage(currentPage)}>
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && jobs.length === 0 && (
          <div className="jb-empty-state">
            <span className="jb-empty-icon">📭</span>
            <h3>No jobs match your filters</h3>
            <p>Try adjusting your search or clearing some filters</p>
            <button className="jb-retry-btn" onClick={handleClearAll}>
              Clear All Filters
            </button>
          </div>
        )}

        {/* Job List */}
        {!loading && !error && jobs.length > 0 && (
          <div className="jb-list">
            {jobs.map((job) => {
              const salary = formatSalary(job);
              return (
                <Link
                  to={`/job/${job._id}`}
                  className="jb-card"
                  key={job._id}
                >
                  {/* Decorative hover circles */}
                  <div className="jb-card-deco">
                    <div className="jb-deco-circle c1"></div>
                    <div className="jb-deco-circle c2"></div>
                  </div>

                  {/* Company Initial Avatar */}
                  <div className="jb-card-avatar">
                    {(job.companyName || job.title || "J")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  {/* Card Content */}
                  <div className="jb-card-body">
                    {/* Row 1: Title + Badge + Time + Bookmark */}
                    <div className="jb-card-row-top">
                      <div className="jb-card-title-group">
                        <h3 className="jb-card-title">{job.title}</h3>
                        <span className="jb-card-badge">New</span>
                      </div>
                      <div className="jb-card-meta-right">
                        <span className="jb-card-time">
                          {timeAgo(job.jobPostedOn)}
                        </span>
                        <span className="jb-card-bookmark">🔖</span>
                      </div>
                    </div>

                    {/* Row 2: Company name */}
                    {job.companyName && (
                      <p className="jb-card-company">
                        {job.companyName} <span className="jb-verified">✓</span>
                      </p>
                    )}

                    {/* Row 3: Detail chips */}
                    <div className="jb-card-details">
                      <span className="jb-detail-chip location">
                        📍 {job.city}, {job.country}
                      </span>
                      <span className="jb-detail-chip category">
                        🏢 {job.category}
                      </span>
                      {salary && (
                        <span className="jb-detail-chip salary">
                           {salary}
                        </span>
                      )}
                    </div>

                    {/* Row 4: Description */}
                    {job.description && (
                      <p className="jb-card-desc">
                        {job.description.length > 100
                          ? job.description.substring(0, 100) + "..."
                          : job.description}
                      </p>
                    )}

                    {/* Row 5: Footer meta + CTA */}
                    <div className="jb-card-footer">
                      <div className="jb-card-footer-meta">
                        <span>🏠 On-site</span>
                        <span>📅 Posted {timeAgo(job.jobPostedOn)}</span>
                      </div>
                      <div className="jb-card-cta">
                        <span>View job →</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </main>
    </div>
  );
};

export default Jobs;
