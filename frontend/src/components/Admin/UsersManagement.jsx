import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", page);
      params.append("limit", 15);
      if (roleFilter) params.append("role", roleFilter);

      const { data } = await axios.get(
        `http://localhost:4000/api/v1/admin/users?${params.toString()}`,
        { withCredentials: true }
      );
      setUsers(data.users);
      setTotalUsers(data.totalUsers);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);
    } catch (error) {
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, [roleFilter]);

  const handleSuspend = async (userId, currentStatus) => {
    const action = currentStatus ? "unsuspend" : "suspend";
    if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      const { data } = await axios.patch(
        `http://localhost:4000/api/v1/admin/users/${userId}/suspend`,
        {},
        { withCredentials: true }
      );
      toast.success(data.message);
      // Update local state
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, isSuspended: !u.isSuspended } : u
        )
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update user");
    }
  };

  const handleDelete = async (userId, userName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${userName}"? This will also delete all their jobs and applications. This action cannot be undone.`
      )
    )
      return;

    try {
      const { data } = await axios.delete(
        `http://localhost:4000/api/v1/admin/users/${userId}`,
        { withCredentials: true }
      );
      toast.success(data.message);
      // Remove from local state
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setTotalUsers((prev) => prev - 1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    }
  };

  // Client-side search filter on fetched page
  const filteredUsers = searchTerm
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : users;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Users Management</h1>
        <p>{totalUsers} total users</p>
      </div>

      {/* Filters */}
      <div className="admin-toolbar">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="admin-search-input"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="admin-filter-select"
        >
          <option value="">All Roles</option>
          <option value="Job Seeker">Job Seekers</option>
          <option value="Employer">Employers</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner"></div>
          <p>Loading users...</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="admin-table-empty">
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td className="admin-table-name">{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`admin-role-badge ${user.role.replace(" ", "-").toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`admin-status-badge ${
                          user.isSuspended ? "suspended" : "active"
                        }`}
                      >
                        {user.isSuspended ? "Suspended" : "Active"}
                      </span>
                    </td>
                    <td>
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <div className="admin-action-btns">
                        {user.role !== "Admin" && (
                          <>
                            <button
                              className={`admin-btn ${
                                user.isSuspended ? "btn-unsuspend" : "btn-suspend"
                              }`}
                              onClick={() =>
                                handleSuspend(user._id, user.isSuspended)
                              }
                            >
                              {user.isSuspended ? "Unsuspend" : "Suspend"}
                            </button>
                            <button
                              className="admin-btn btn-delete"
                              onClick={() => handleDelete(user._id, user.name)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {user.role === "Admin" && (
                          <span className="admin-no-action">—</span>
                        )}
                      </div>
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
            onClick={() => fetchUsers(currentPage - 1)}
          >
            ← Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => fetchUsers(currentPage + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
