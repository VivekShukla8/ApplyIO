import React, { useContext, useEffect, useState } from "react";
import { Link, useParams, Navigate, useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { Context } from "../../main";
import {
  FiArrowLeft,
  FiShare2,
  FiEdit3,
  FiMapPin,
  FiCalendar,
  FiBriefcase,
  FiDollarSign,
  FiGrid,
  FiGlobe,
  FiFileText,
  FiCheckCircle,
} from "react-icons/fi";

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appliedAppId, setAppliedAppId] = useState(null);
  const navigateTo = useNavigate();
  const { isAuthorized, user } = useContext(Context);

  useEffect(() => {
    setLoading(true);
    axiosInstance
      .get(`/job/${id}`)
      .then((res) => {
        setJob(res.data.job);
      })
      .catch(() => {
        navigateTo("/notfound");
      })
      .finally(() => setLoading(false));

    if (user && user.role === "Job Seeker") {
      axiosInstance
        .get("/application/jobseeker/getall")
        .then((res) => {
          const apps = res.data.applications;
          const appliedApp = apps.find(
            (app) => (app.jobId && app.jobId._id === id) || app.jobId === id
          );
          if (appliedApp) {
            setAppliedAppId(appliedApp._id);
          }
        })
        .catch(() => {});
    }
  }, [id, user, navigateTo]);

  if (!isAuthorized) return <Navigate to="/login" />;

  if (loading) {
    return (
      <section className="jd-page">
        <div className="jd-container">
          <div className="appsdash-loading">
            <div className="profile-spinner"></div>
            <p>Loading job details...</p>
          </div>
        </div>
      </section>
    );
  }

  if (!job) return null;

  const salary = job.fixedSalary
    ? `₹${Number(job.fixedSalary).toLocaleString("en-IN")}`
    : job.salaryFrom && job.salaryTo
      ? `₹${Number(job.salaryFrom).toLocaleString("en-IN")} - ₹${Number(job.salaryTo).toLocaleString("en-IN")}`
      : "Not disclosed";

  const postedDate = job.jobPostedOn
    ? new Date(job.jobPostedOn).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  const initial = job.companyName ? job.companyName[0].toUpperCase() : "?";
  const isEmployer = user?.role === "Employer";
  const isOwner = isEmployer && job.postedBy === user?._id;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${job.title} at ${job.companyName}`,
        text: `Check out this job: ${job.title} at ${job.companyName}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      import("react-hot-toast").then(({ default: toast }) =>
        toast.success("Link copied to clipboard!")
      );
    }
  };

  return (
    <section className="jd-page">
      {/* Background circles */}
      <div className="postjob-bg-circle postjob-bg-circle-1"></div>
      <div className="postjob-bg-circle postjob-bg-circle-2"></div>

      <div className="jd-container">
        {/* Top Nav */}
        <div className="jd-topbar">
          <Link to="/job/getall" className="jd-back-link">
            <FiArrowLeft /> Back to Jobs
          </Link>
          <div className="jd-topbar-actions">
            <button className="jd-share-btn" onClick={handleShare}>
              <FiShare2 /> Share Job
            </button>
            {isOwner && (
              <Link to="/job/me" className="jd-edit-btn">
                <FiEdit3 /> Edit Job
              </Link>
            )}
          </div>
        </div>

        {/* Page Header */}
        <div className="jd-page-header">
          <div>
            <h1 className="jd-page-title">Job Details</h1>
            <p className="jd-page-subtitle">
              View complete information about this job opportunity
            </p>
          </div>
        </div>

        {/* Hero Card */}
        <div className="jd-hero-card">
          <div className="jd-hero-left">
            <div className="jd-company-avatar">{initial}</div>
            <div className="jd-hero-info">
              <div className="jd-hero-title-row">
                <h2 className="jd-hero-title">{job.title}</h2>
                <span
                  className={`jd-status-badge ${job.expired ? "jd-expired" : "jd-active"}`}
                >
                  {job.expired ? "Expired" : "Active"}
                </span>
              </div>
              <p className="jd-hero-company">{job.companyName}</p>
              <div className="jd-hero-meta">
                <span>
                  <FiGrid /> {job.category}
                </span>
                <span>
                  <FiGlobe /> {job.country}
                </span>
                <span>
                  <FiMapPin /> {job.city}
                </span>
                <span>
                  <FiCalendar /> Posted on {postedDate}
                </span>
              </div>
            </div>
          </div>
          <div className="jd-hero-salary">
            <span className="jd-salary-label">
              <FiDollarSign /> Salary Range
            </span>
            <p className="jd-salary-value">{salary}</p>
            <span className="jd-salary-sub">per annum</span>
          </div>
        </div>

        {/* Quick Info Cards */}
        <div className="jd-quick-row">
          <div className="jd-quick-card">
            <FiBriefcase className="jd-quick-icon" />
            <div>
              <span className="jd-quick-label">Category</span>
              <p className="jd-quick-value">{job.category}</p>
            </div>
          </div>
          <div className="jd-quick-card">
            <FiMapPin className="jd-quick-icon" />
            <div>
              <span className="jd-quick-label">Location</span>
              <p className="jd-quick-value">
                {job.city}, {job.country}
              </p>
            </div>
          </div>
          <div className="jd-quick-card">
            <FiCalendar className="jd-quick-icon" />
            <div>
              <span className="jd-quick-label">Posted On</span>
              <p className="jd-quick-value">{postedDate}</p>
            </div>
          </div>
          <div className="jd-quick-card">
            <FiDollarSign className="jd-quick-icon" />
            <div>
              <span className="jd-quick-label">Salary</span>
              <p className="jd-quick-value">{salary}</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="jd-content-grid">
          {/* Left Column — Description */}
          <div className="jd-content-left">
            <div className="jd-section-card">
              <div className="jd-section-header">
                <FiFileText className="jd-section-icon" />
                <h3>Job Description</h3>
              </div>
              <pre className="jd-description-text">{job.description}</pre>
            </div>
          </div>

          {/* Right Column — Overview + Skills */}
          <div className="jd-content-right">
            {/* Job Overview */}
            <div className="jd-section-card jd-overview-card">
              <h3 className="jd-overview-title">Job Overview</h3>
              <div className="jd-overview-grid">
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Company</span>
                  <span className="jd-ov-value">{job.companyName}</span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Category</span>
                  <span className="jd-ov-value">{job.category}</span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Country</span>
                  <span className="jd-ov-value">{job.country}</span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">City</span>
                  <span className="jd-ov-value">{job.city}</span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Location</span>
                  <span className="jd-ov-value">{job.location}</span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Job Posted On</span>
                  <span className="jd-ov-value">{postedDate}</span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Status</span>
                  <span className="jd-ov-value">
                    {job.expired ? "Expired" : "Active"}
                  </span>
                </div>
                <div className="jd-overview-row">
                  <span className="jd-ov-label">Salary</span>
                  <span className="jd-ov-value">{salary}</span>
                </div>
              </div>
            </div>

            {/* Required Skills */}
            {job.skills && job.skills.length > 0 && (
              <div className="jd-section-card jd-skills-card">
                <div className="jd-section-header">
                  <FiCheckCircle className="jd-section-icon" />
                  <h3>Required Skills</h3>
                </div>
                <div className="jd-skills-tags">
                  {job.skills.map((skill, idx) => (
                    <span key={idx} className="jd-skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="jd-cta-bar">
          <div className="jd-cta-text">
            {isOwner ? (
              <>
                <span className="jd-cta-icon">📢</span>
                <div>
                  <h4>Looking for the perfect candidate?</h4>
                  <p>
                    Share this job with your network and find the best talent
                    faster.
                  </p>
                </div>
              </>
            ) : (
              <>
                <span className="jd-cta-icon">🚀</span>
                <div>
                  <h4>Interested in this opportunity?</h4>
                  <p>Apply now and take the next step in your career.</p>
                </div>
              </>
            )}
          </div>
          <div className="jd-cta-actions">
            <button className="jd-share-btn" onClick={handleShare}>
              <FiShare2 /> Share Job
            </button>
            {isOwner ? (
              <Link to="/applications/me" className="jd-apply-btn">
                View Applications
              </Link>
            ) : !isEmployer && appliedAppId ? (
              <>
                <button className="jd-applied-btn" disabled>
                  ✓ Already Applied
                </button>
                <Link to="/applications/me" className="jd-track-btn">
                  Track Application
                </Link>
              </>
            ) : !isEmployer ? (
              <Link to={`/application/${job._id}`} className="jd-apply-btn">
                Apply Now
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default JobDetails;
