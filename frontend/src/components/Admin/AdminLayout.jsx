import React, { useContext } from "react";
import { NavLink, Outlet, Navigate } from "react-router-dom";
import { Context } from "../../main";
import { RxDashboard } from "react-icons/rx";
import { FiUsers, FiBriefcase } from "react-icons/fi";

const AdminLayout = () => {
  const { user, isAuthorized } = useContext(Context);

  // Redirect non-admin users
  if (!isAuthorized || !user || user.role !== "Admin") {
    return <Navigate to="/" />;
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        {/* Navigation label */}
        <div className="admin-nav-label">NAVIGATION</div>

        {/* Nav links */}
        <nav className="admin-nav">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            <RxDashboard className="admin-nav-icon" />
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            <FiUsers className="admin-nav-icon" />
            Users
          </NavLink>
          <NavLink
            to="/admin/jobs"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            <FiBriefcase className="admin-nav-icon" />
            Jobs
          </NavLink>
        </nav>

        {/* Promo card */}
        <div className="admin-promo-card">
          <div className="admin-promo-icon">📊</div>
          <h4>Grow your platform</h4>
          <p>Track analytics and improve placement outcomes.</p>
          <button className="admin-promo-btn">View Reports →</button>
        </div>

        {/* User profile */}
        <div className="admin-sidebar-user">
          <div className="admin-user-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="admin-user-info">
            <span className="admin-user-name">{user.name}</span>
            <span className="admin-user-email">{user.email}</span>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
