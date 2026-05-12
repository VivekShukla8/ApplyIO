import React, { useContext, useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";
import { Context } from "../../main";
import { useNavigate, Navigate, Link } from "react-router-dom";
import {
  FiBriefcase,
  FiMapPin,
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiSearch,
  FiCalendar,
  FiDollarSign,
  FiGrid,
  FiCheck,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiUsers,
} from "react-icons/fi";
import {
  HiOutlineBuildingOffice2,
} from "react-icons/hi2";

const ITEMS_PER_PAGE = 2;

const MyJobs = () => {
  const [myJobs, setMyJobs] = useState([]);
  const [editingMode, setEditingMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const { data } = await axiosInstance.get("/job/getmyjobs");
        setMyJobs(data.myJobs);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch jobs");
        setMyJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  if (!isAuthorized || (user && user.role !== "Employer")) {
    return <Navigate to="/login" />;
  }

  // ─── Edit Handlers ───────────────────────────────
  const handleEnableEdit = (jobId) => setEditingMode(jobId);
  const handleDisableEdit = () => setEditingMode(null);

  const handleUpdateJob = async (jobId) => {
    const updatedJob = myJobs.find((job) => job._id === jobId);
    try {
      const { data } = await axiosInstance.put(`/job/update/${jobId}`, updatedJob);
      toast.success(data.message);
      setEditingMode(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update job");
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      const { data } = await axiosInstance.delete(`/job/delete/${jobId}`);
      toast.success(data.message);
      setMyJobs((prev) => prev.filter((job) => job._id !== jobId));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete job");
    }
  };

  const handleInputChange = (jobId, field, value) => {
    setMyJobs((prev) =>
      prev.map((job) =>
        job._id === jobId ? { ...job, [field]: value } : job
      )
    );
  };

  // ─── Stats ────────────────────────────────────────
  const totalJobs = myJobs.length;
  const activeJobs = myJobs.filter((j) => !j.expired).length;
  const expiredJobs = myJobs.filter((j) => j.expired).length;

  // ─── Filter + Sort ────────────────────────────────
  const categories = [...new Set(myJobs.map((j) => j.category))];

  const filtered = myJobs
    .filter((job) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        job.title?.toLowerCase().includes(q) ||
        job.companyName?.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && !job.expired) ||
        (statusFilter === "Expired" && job.expired);
      const matchCategory =
        categoryFilter === "All" || job.category === categoryFilter;
      return matchSearch && matchStatus && matchCategory;
    })
    .sort((a, b) => {
      if (sortOrder === "newest")
        return new Date(b.jobPostedOn) - new Date(a.jobPostedOn);
      return new Date(a.jobPostedOn) - new Date(b.jobPostedOn);
    });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedJobs = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, categoryFilter, sortOrder]);

  const getInitial = (name) => (name ? name[0].toUpperCase() : "?");

  const formatSalary = (job) => {
    if (job.fixedSalary) return `₹ ${Number(job.fixedSalary).toLocaleString("en-IN")}`;
    if (job.salaryFrom && job.salaryTo)
      return `₹ ${Number(job.salaryFrom).toLocaleString("en-IN")} - ₹ ${Number(job.salaryTo).toLocaleString("en-IN")}`;
    return "Not specified";
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="myjobs-page">
      {/* Background Decorations */}
      <div className="postjob-bg-circle postjob-bg-circle-1"></div>
      <div className="postjob-bg-circle postjob-bg-circle-2"></div>

      <div className="myjobs-container">
        {/* Header */}
        <div className="myjobs-header">
          <div className="myjobs-header-left">
            <div className="postjob-header-icon">
              <FiBriefcase />
            </div>
            <div>
              <h1 className="postjob-title">Your Posted Jobs</h1>
              <p className="postjob-subtitle">
                Manage and track all the jobs you have posted
              </p>
            </div>
          </div>
          <Link to="/job/post" className="myjobs-post-btn">
            <FiPlus /> Post New Job
          </Link>
        </div>

        {/* Stats Row */}
        <div className="myjobs-stats-row">
          <div className="myjobs-stat-card">
            <div className="myjobs-stat-icon stat-blue">
              <FiBriefcase />
            </div>
            <div>
              <h3>{totalJobs}</h3>
              <p>Total Jobs</p>
              <span>Jobs posted</span>
            </div>
          </div>
          <div className="myjobs-stat-card">
            <div className="myjobs-stat-icon stat-green">
              <FiCheck />
            </div>
            <div>
              <h3>{activeJobs}</h3>
              <p>Active Jobs</p>
              <span>Currently active</span>
            </div>
          </div>
          <div className="myjobs-stat-card">
            <div className="myjobs-stat-icon stat-red">
              <FiX />
            </div>
            <div>
              <h3>{expiredJobs}</h3>
              <p>Expired Jobs</p>
              <span>No longer active</span>
            </div>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="myjobs-filters">
          <div className="myjobs-search-wrap">
            <FiSearch />
            <input
              type="text"
              placeholder="Search jobs by title or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Job Cards */}
        {loading ? (
          <div className="myjobs-loading">
            <div className="profile-spinner"></div>
            <p>Loading your jobs...</p>
          </div>
        ) : paginatedJobs.length === 0 ? (
          <div className="myjobs-empty">
            <FiBriefcase className="myjobs-empty-icon" />
            <h3>No jobs found</h3>
            <p>
              {myJobs.length === 0
                ? "You haven't posted any jobs yet. Start by creating one!"
                : "No jobs match your current filters."}
            </p>
            {myJobs.length === 0 && (
              <Link to="/job/post" className="myjobs-post-btn">
                <FiPlus /> Post Your First Job
              </Link>
            )}
          </div>
        ) : (
          <div className="myjobs-list">
            {paginatedJobs.map((job) => (
              <div
                key={job._id}
                className={`myjobs-card ${editingMode === job._id ? "myjobs-card-editing" : ""
                  }`}
              >
                <div className="myjobs-card-main">
                  {/* Avatar */}
                  <div className="myjobs-card-avatar">
                    {getInitial(job.companyName || job.title)}
                  </div>

                  {/* Info */}
                  <div className="myjobs-card-info">
                    <div className="myjobs-card-top">
                      <h3>
                        {editingMode === job._id ? (
                          <input
                            type="text"
                            className="myjobs-inline-input"
                            value={job.title}
                            onChange={(e) =>
                              handleInputChange(job._id, "title", e.target.value)
                            }
                          />
                        ) : (
                          job.title
                        )}
                        <span
                          className={`myjobs-status-badge ${job.expired ? "myjobs-expired" : "myjobs-active"
                            }`}
                        >
                          {job.expired ? "Expired" : "Active"}
                        </span>
                      </h3>
                      {editingMode === job._id ? (
                        <div className="myjobs-card-company-edit">
                          <HiOutlineBuildingOffice2 />
                          <input
                            type="text"
                            className="myjobs-inline-input myjobs-inline-sm"
                            value={job.companyName || ""}
                            onChange={(e) =>
                              handleInputChange(
                                job._id,
                                "companyName",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      ) : (
                        <p className="myjobs-card-company">
                          <HiOutlineBuildingOffice2 /> {job.companyName}
                        </p>
                      )}
                    </div>

                    <div className="myjobs-card-meta">
                      <span>
                        <FiMapPin /> {job.country}
                      </span>
                      <span>·</span>
                      <span>{job.city}</span>
                      <span>·</span>
                      <span>
                        <FiGrid /> {job.category}
                      </span>
                      <span>·</span>
                      <span>
                        <FiDollarSign /> {formatSalary(job)}
                      </span>
                      <span>·</span>
                      <span>
                        <FiCalendar />{" "}
                        {editingMode === job._id
                          ? "Editing..."
                          : `Posted on ${formatDate(job.jobPostedOn)}`}
                      </span>
                    </div>

                    {editingMode !== job._id && (
                      <p className="myjobs-card-desc">
                        {job.description?.substring(0, 120)}
                        {job.description?.length > 120 ? "..." : ""}
                      </p>
                    )}

                    {/* Editing fields */}
                    {editingMode === job._id && (
                      <div className="myjobs-edit-grid">
                        <div className="myjobs-edit-row">
                          <label>Country</label>
                          <input
                            type="text"
                            value={job.country}
                            onChange={(e) =>
                              handleInputChange(job._id, "country", e.target.value)
                            }
                          />
                        </div>
                        <div className="myjobs-edit-row">
                          <label>City</label>
                          <input
                            type="text"
                            value={job.city}
                            onChange={(e) =>
                              handleInputChange(job._id, "city", e.target.value)
                            }
                          />
                        </div>
                        <div className="myjobs-edit-row">
                          <label>Location</label>
                          <input
                            type="text"
                            value={job.location}
                            onChange={(e) =>
                              handleInputChange(job._id, "location", e.target.value)
                            }
                          />
                        </div>
                        <div className="myjobs-edit-row">
                          <label>Status</label>
                          <select
                            value={job.expired}
                            onChange={(e) =>
                              handleInputChange(job._id, "expired", e.target.value)
                            }
                          >
                            <option value={false}>Active</option>
                            <option value={true}>Expired</option>
                          </select>
                        </div>
                        <div className="myjobs-edit-row myjobs-edit-full">
                          <label>Description</label>
                          <textarea
                            rows={3}
                            value={job.description}
                            onChange={(e) =>
                              handleInputChange(
                                job._id,
                                "description",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="myjobs-card-actions">
                    {editingMode === job._id ? (
                      <>
                        <button
                          className="myjobs-btn myjobs-btn-save"
                          onClick={() => handleUpdateJob(job._id)}
                        >
                          <FiCheck /> Save
                        </button>
                        <button
                          className="myjobs-btn myjobs-btn-cancel"
                          onClick={handleDisableEdit}
                        >
                          <FiX /> Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="myjobs-btn myjobs-btn-edit"
                          onClick={() => handleEnableEdit(job._id)}
                        >
                          <FiEdit2 /> Edit
                        </button>
                        <button
                          className="myjobs-btn myjobs-btn-delete"
                          onClick={() => handleDeleteJob(job._id)}
                        >
                          <FiTrash2 />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="myjobs-pagination">
            <span className="myjobs-page-info">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
              {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of{" "}
              {filtered.length} jobs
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
    </section>
  );
};

export default MyJobs;
