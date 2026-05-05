import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const JobsManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expiredFilter, setExpiredFilter] = useState("");

  const fetchJobs = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("limit", 15);
      if (expiredFilter !== "") params.append("expired", expiredFilter);

      const { data } = await axios.get(
        `http://localhost:4000/api/v1/admin/jobs?${params.toString()}`,
        { withCredentials: true }
      );
      setJobs(data.jobs);
      setTotalJobs(data.totalJobs);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);
    } catch (error) {
      toast.error("Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(1);
  }, [expiredFilter]);

  const handleDelete = async (jobId, jobTitle) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${jobTitle}"? All applications for this job will also be deleted. This action cannot be undone.`
      )
    )
      return;

    try {
      const { data } = await axios.delete(
        `http://localhost:4000/api/v1/admin/jobs/${jobId}`,
        { withCredentials: true }
      );
      toast.success(data.message);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setTotalJobs((prev) => prev - 1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete job");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Jobs Management</h1>
        <p>{totalJobs} total jobs</p>
      </div>

      {/* Filter */}
      <div className="admin-toolbar">
        <select
          value={expiredFilter}
          onChange={(e) => setExpiredFilter(e.target.value)}
          className="admin-filter-select"
        >
          <option value="">All Jobs</option>
          <option value="false">Active</option>
          <option value="true">Expired</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner"></div>
          <p>Loading jobs...</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Location</th>
                <th>Posted By</th>
                <th>Status</th>
                <th>Posted On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="admin-table-empty">
                    No jobs found
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job._id}>
                    <td className="admin-table-name">{job.title}</td>
                    <td>{job.category}</td>
                    <td>
                      {job.city}, {job.country}
                    </td>
                    <td>
                      {job.postedBy ? (
                        <div>
                          <div className="admin-employer-name">
                            {job.postedBy.name}
                          </div>
                          <div className="admin-employer-email">
                            {job.postedBy.email}
                          </div>
                        </div>
                      ) : (
                        <span className="admin-text-muted">Deleted user</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`admin-status-badge ${
                          job.expired ? "expired" : "active"
                        }`}
                      >
                        {job.expired ? "Expired" : "Active"}
                      </span>
                    </td>
                    <td>
                      {new Date(job.jobPostedOn).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <button
                        className="admin-btn btn-delete"
                        onClick={() => handleDelete(job._id, job.title)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="admin-pagination">
          <button
            disabled={currentPage <= 1}
            onClick={() => fetchJobs(currentPage - 1)}
          >
            ← Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => fetchJobs(currentPage + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default JobsManagement;
