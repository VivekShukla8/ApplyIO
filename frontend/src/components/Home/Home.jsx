import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import { Navigate, Link } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import {
  FiArrowRight,
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiUsers,
  FiUserPlus,
  FiSearch,
  FiGrid,
  FiStar,
} from "react-icons/fi";
import {
  MdOutlineDesignServices,
  MdOutlineWebhook,
  MdAccountBalance,
  MdOutlineAnimation,
} from "react-icons/md";
import { TbAppsFilled } from "react-icons/tb";
import { FaReact } from "react-icons/fa";
import { GiArtificialIntelligence } from "react-icons/gi";
import { IoGameController } from "react-icons/io5";
import {
  FaCode,
  FaDatabase,
  FaChartLine,
  FaFlask,
  FaProjectDiagram,
  FaKeyboard,
  FaCog,
} from "react-icons/fa";

/* ─── category icon map ─── */
const CATEGORY_ICON_MAP = {
  "Graphics & Design": <MdOutlineDesignServices />,
  "Mobile App Development": <TbAppsFilled />,
  "Frontend Web Development": <MdOutlineWebhook />,
  "Full Stack Development": <FaReact />,
  "Account & Finance": <MdAccountBalance />,
  "Artificial Intelligence": <GiArtificialIntelligence />,
  "Video Animation": <MdOutlineAnimation />,
  "Game Development": <IoGameController />,
  "Software Development": <FaCode />,
  "Software Testing": <FaFlask />,
  "Data Science": <FaDatabase />,
  "Data Analyst": <FaChartLine />,
  "ML Engineer": <GiArtificialIntelligence />,
  "Data Entry Operator": <FaKeyboard />,
  "Business Development Executive": <FaProjectDiagram />,
  Management: <FaCog />,
};

const CATEGORY_COLORS = [
  "#4361ee",
  "#7c3aed",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#0ea5e9",
];

/* ─── Company Logo with fallback chain ─── */
const CompanyLogo = ({ name, color }) => {
  const domain = name.toLowerCase().replace(/\s+/g, "") + ".com";
  const sources = [
    `https://logo.clearbit.com/${domain}?size=80`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
  ];
  const [srcIdx, setSrcIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (srcIdx < sources.length - 1) {
      setSrcIdx((prev) => prev + 1);
    } else {
      setFailed(true);
    }
  };

  if (failed) {
    return (
      <div className="hp-comp-logo-fallback" style={{ background: `${color}18`, color }}>
        {name[0].toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={sources[srcIdx]}
      alt={name}
      className="hp-comp-logo-img"
      onError={handleError}
    />
  );
};

const Home = () => {
  const { isAuthorized, user } = useContext(Context);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthorized) return;
    axiosInstance
      .get("/job/getall?limit=100")
      .then((res) => setJobs(res.data.jobs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuthorized]);

  if (!isAuthorized) return <Navigate to="/login" />;

  /* ─── derived data ─── */
  const activeJobs = jobs.filter((j) => !j.expired);

  // Categories with real counts
  const categoryMap = {};
  activeJobs.forEach((j) => {
    categoryMap[j.category] = (categoryMap[j.category] || 0) + 1;
  });
  const categories = Object.entries(categoryMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Top companies with real counts
  const companyMap = {};
  activeJobs.forEach((j) => {
    if (!companyMap[j.companyName]) {
      companyMap[j.companyName] = {
        name: j.companyName,
        location: j.location || `${j.city}, ${j.country}`,
        count: 0,
      };
    }
    companyMap[j.companyName].count++;
  });
  const companies = Object.values(companyMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Featured jobs (newest 4 active jobs)
  const featuredJobs = [...activeJobs]
    .sort((a, b) => new Date(b.jobPostedOn) - new Date(a.jobPostedOn))
    .slice(0, 4);

  const formatSalary = (job) => {
    if (job.fixedSalary) return `₹ ${Number(job.fixedSalary).toLocaleString("en-IN")}`;
    if (job.salaryFrom && job.salaryTo)
      return `₹ ${Number(job.salaryFrom).toLocaleString("en-IN")} - ₹ ${Number(job.salaryTo).toLocaleString("en-IN")}`;
    return "Not disclosed";
  };

  const timeAgo = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 30) return `${diffDays} days ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
  };

  return (
    <section className="hp-page">
      {/* Background decorations */}
      <div className="hp-bg-blob hp-bg-blob-1"></div>
      <div className="hp-bg-blob hp-bg-blob-2"></div>

      {/* ═══════════ HERO ═══════════ */}
      <div className="hp-hero">
        <div className="hp-container">
          <div className="hp-hero-grid">
            <div className="hp-hero-left">
              <span className="hp-hero-badge">
                <FiStar /> #1 Job Platform in India
              </span>
              <h1 className="hp-hero-heading">
                Find Your Dream Job <br />
                With <span className="hp-gradient-text">Top Companies</span>
                <br />
                Across The World
              </h1>
              <p className="hp-hero-desc">
                Discover opportunities that match your skills and passions.
                Connect with employers seeking talent like yours for rewarding
                careers.
              </p>
              <div className="hp-hero-cta">
                <Link to="/job/getall" className="hp-btn-primary">
                  Explore Jobs <FiArrowRight />
                </Link>
                {user?.role === "Employer" && (
                  <Link to="/job/post" className="hp-btn-outline">
                    Post a Job
                  </Link>
                )}
                {user?.role === "Job Seeker" && (
                  <Link to="/job/getall" className="hp-btn-outline">
                    <FiSearch /> Search Jobs
                  </Link>
                )}
              </div>
              <div className="hp-hero-trusted">
                <span>Trusted by 10,000+ companies worldwide</span>
              </div>
            </div>
            <div className="hp-hero-right">
              <div className="hp-hero-illustration">
                <img src="/heroS.jpg" alt="Find your dream job" />
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="hp-stats-bar">
            <div className="hp-stat">
              <FiBriefcase className="hp-stat-icon" />
              <div>
                <h3>{activeJobs.length > 0 ? `${activeJobs.length}+` : "—"}</h3>
                <p>Live Jobs</p>
              </div>
            </div>
            <div className="hp-stat">
              <FiGrid className="hp-stat-icon" />
              <div>
                <h3>{Object.keys(companyMap).length > 0 ? `${Object.keys(companyMap).length}+` : "—"}</h3>
                <p>Companies</p>
              </div>
            </div>
            <div className="hp-stat">
              <FiUsers className="hp-stat-icon" />
              <div>
                <h3>{Object.keys(categoryMap).length > 0 ? `${Object.keys(categoryMap).length}+` : "—"}</h3>
                <p>Categories</p>
              </div>
            </div>
            <div className="hp-stat">
              <FiUserPlus className="hp-stat-icon" />
              <div>
                <h3>{jobs.length > 0 ? `${jobs.length}+` : "—"}</h3>
                <p>Total Listings</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <div className="hp-section hp-how">
        <div className="hp-container">
          <h2 className="hp-section-title">How Career Connect Works !</h2>
          <div className="hp-how-grid">
            <div className="hp-how-card">
              <div className="hp-how-step">01</div>
              <div className="hp-how-icon" style={{ background: "#e0e7ff", color: "#4361ee" }}>
                <FiUserPlus />
              </div>
              <h4>Create Account</h4>
              <p>Sign up and build your profile to get started on your career journey.</p>
            </div>
            <div className="hp-how-card">
              <div className="hp-how-step">02</div>
              <div className="hp-how-icon" style={{ background: "#fef3c7", color: "#f59e0b" }}>
                <FiSearch />
              </div>
              <h4>Find a Job / Post a Job</h4>
              <p>Search for jobs that match your skills or post a job to find the perfect candidate.</p>
            </div>
            <div className="hp-how-card">
              <div className="hp-how-step">03</div>
              <div className="hp-how-icon" style={{ background: "#dcfce7", color: "#10b981" }}>
                <FiBriefcase />
              </div>
              <h4>Apply for Job / Recruit</h4>
              <p>Apply to jobs with one click or recruit top talent and grow your team.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ POPULAR CATEGORIES ═══════════ */}
      <div className="hp-section hp-categories">
        <div className="hp-container">
          <div className="hp-section-header">
            <h2 className="hp-section-title">Popular Categories</h2>
            <Link to="/job/getall" className="hp-view-all">
              View All Categories <FiArrowRight />
            </Link>
          </div>
          {loading ? (
            <div className="hp-loading-row">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="hp-skeleton-card"></div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="hp-empty-msg">No categories found yet. Post a job to get started!</p>
          ) : (
            <div className="hp-cat-grid">
              {categories.map((cat, i) => (
                <Link
                  to={`/job/getall?category=${encodeURIComponent(cat.name)}`}
                  key={cat.name}
                  className="hp-cat-card"
                >
                  <div
                    className="hp-cat-icon"
                    style={{
                      background: `${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}15`,
                      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                    }}
                  >
                    {CATEGORY_ICON_MAP[cat.name] || <FiGrid />}
                  </div>
                  <h4>{cat.name}</h4>
                  <p>{cat.count} Open Position{cat.count !== 1 ? "s" : ""}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ═══════════ TOP COMPANIES ═══════════ */}
      <div className="hp-section hp-companies">
        <div className="hp-container">
          <div className="hp-section-header">
            <div>
              <h2 className="hp-section-title">Top Companies</h2>
              <p className="hp-section-subtitle">Explore opportunities from top companies hiring right now.</p>
            </div>
            <Link to="/job/getall" className="hp-view-all">
              View All Companies <FiArrowRight />
            </Link>
          </div>
          {loading ? (
            <div className="hp-loading-row">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="hp-skeleton-card"></div>
              ))}
            </div>
          ) : companies.length === 0 ? (
            <p className="hp-empty-msg">No companies found yet.</p>
          ) : (
            <div className="hp-comp-grid">
              {companies.map((comp, i) => {
                const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
                return (
                  <div key={comp.name} className="hp-comp-card">
                    {/* Verified badge */}
                    <span className="hp-comp-verified" style={{ background: `${color}20`, color }}>✓</span>
                    {/* Logo */}
                    <div className="hp-comp-logo-wrap" style={{ borderColor: `${color}25` }}>
                      <CompanyLogo name={comp.name} color={color} />
                    </div>
                    <h4>{comp.name}</h4>
                    <p className="hp-comp-loc">
                      <FiMapPin /> {comp.location}
                    </p>
                    <span className="hp-comp-badge" style={{ color }}>
                      {comp.count} Open Position{comp.count !== 1 ? "s" : ""}
                    </span>
                    {/* Bottom wave SVG */}
                    <svg className="hp-comp-wave-svg" viewBox="0 0 200 40" preserveAspectRatio="none">
                      <path d="M0 20 Q50 0 100 20 T200 20 L200 40 L0 40 Z" fill={`${color}10`} />
                      <path d="M0 25 Q50 10 100 25 T200 25 L200 40 L0 40 Z" fill={`${color}08`} />
                    </svg>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ═══════════ FEATURED JOBS ═══════════ */}
      <div className="hp-section hp-featured">
        <div className="hp-container">
          <div className="hp-section-header">
            <h2 className="hp-section-title">Featured Jobs</h2>
            <Link to="/job/getall" className="hp-view-all">
              View All Jobs <FiArrowRight />
            </Link>
          </div>
          {loading ? (
            <div className="hp-loading-row">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="hp-skeleton-card" style={{ height: 200 }}></div>
              ))}
            </div>
          ) : featuredJobs.length === 0 ? (
            <p className="hp-empty-msg">No featured jobs yet.</p>
          ) : (
            <div className="hp-jobs-grid">
              {featuredJobs.map((job, i) => {
                const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
                return (
                  <Link
                    to={`/job/${job._id}`}
                    key={job._id}
                    className="hp-job-card"
                  >
                    <div className="hp-job-card-top">
                      <div className="hp-job-company-avatar" style={{ borderColor: `${color}25` }}>
                        <CompanyLogo name={job.companyName} color={color} />
                      </div>
                      <div className="hp-job-company-info">
                        <h5>{job.companyName}</h5>
                        <span>
                          <FiMapPin /> {job.city}, {job.country}
                        </span>
                      </div>
                      <span className="hp-job-time">{timeAgo(job.jobPostedOn)}</span>
                    </div>
                    <h4 className="hp-job-title">{job.title}</h4>
                    <p className="hp-job-salary">
                      {formatSalary(job)}
                    </p>
                    {job.skills && job.skills.length > 0 && (
                      <div className="hp-job-tags">
                        {job.skills.slice(0, 3).map((s, idx) => (
                          <span key={idx}>{s}</span>
                        ))}
                        {job.skills.length > 3 && (
                          <span className="hp-tag-more">+{job.skills.length - 3}</span>
                        )}
                      </div>
                    )}
                    <div className="hp-job-category-tag">{job.category}</div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ═══════════ TESTIMONIALS ═══════════ */}
      <div className="hp-section hp-testimonials">
        <div className="hp-container">
          <h2 className="hp-section-title">What Our Users Say</h2>
          <div className="hp-test-grid">
            <div className="hp-test-card">
              <p className="hp-test-quote">
                "ApplyIO helped me find the perfect job in just 2 weeks.
                The platform is easy to use and highly effective!"
              </p>
              <div className="hp-test-author">
                <div className="hp-test-avatar" style={{ background: "#e0e7ff", color: "#4361ee" }}>N</div>
                <div>
                  <h5>Neha Sharma</h5>
                  <span>Frontend Developer</span>
                </div>
              </div>
            </div>
            <div className="hp-test-card">
              <p className="hp-test-quote">
                "We found amazing talent through ApplyIO. The AI screening
                feature saves us hours of manual review."
              </p>
              <div className="hp-test-author">
                <div className="hp-test-avatar" style={{ background: "#fef3c7", color: "#f59e0b" }}>R</div>
                <div>
                  <h5>Rahul Verma</h5>
                  <span>HR Manager</span>
                </div>
              </div>
            </div>
            <div className="hp-test-card">
              <p className="hp-test-quote">
                "Posting jobs and managing applications is seamless.
                Highly recommended for recruiters."
              </p>
              <div className="hp-test-author">
                <div className="hp-test-avatar" style={{ background: "#dcfce7", color: "#10b981" }}>A</div>
                <div>
                  <h5>Ankit Singh</h5>
                  <span>Talent Acquisition</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ CTA BANNER ═══════════ */}
      <div className="hp-section hp-cta-section">
        <div className="hp-container">
          <div className="hp-cta-banner">
            <div className="hp-cta-text">
              <h2>Ready to take the next step in your career?</h2>
              <p>Join thousands of professionals finding their dream jobs today.</p>
            </div>
            <Link to="/job/getall" className="hp-cta-btn">
              Get Started Now <FiArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
