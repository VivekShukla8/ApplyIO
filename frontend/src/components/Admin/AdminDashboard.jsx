import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const MONTH_NAMES = [
  "", "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const PIE_COLORS = ["#4361ee", "#8b5cf6", "#ef4444", "#f59e0b", "#10b981"];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:4000/api/v1/admin/stats",
          { withCredentials: true }
        );
        setStats(data.stats);
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!stats) {
    return <div className="admin-loading"><p>Failed to load stats.</p></div>;
  }

  // Parse usersByRole
  const jobSeekers = stats.usersByRole.find((r) => r._id === "Job Seeker")?.count || 0;
  const employers = stats.usersByRole.find((r) => r._id === "Employer")?.count || 0;

  // Format monthly data
  const usersMonthly = stats.newUsersPerMonth.map((item) => ({
    month: `${MONTH_NAMES[item._id.month]} '${String(item._id.year).slice(2)}`,
    users: item.count,
  }));

  const appsMonthly = stats.applicationsPerMonth.map((item) => ({
    month: `${MONTH_NAMES[item._id.month]} '${String(item._id.year).slice(2)}`,
    applications: item.count,
  }));

  const categoryData = stats.topCategories.map((item) => ({
    name: item._id,
    value: item.count,
  }));

  const totalCatCount = categoryData.reduce((s, c) => s + c.value, 0);

  // Mini sparkline SVG
  const MiniSparkline = ({ color }) => (
    <svg viewBox="0 0 60 24" className="admin-sparkline">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="2,18 10,14 18,16 26,10 34,12 42,6 50,8 58,4"
      />
    </svg>
  );

  return (
    <div className="admin-dashboard">
      <div className="admin-page-header">
        <h1>Dashboard</h1>
        <p>Overview of your platform performance</p>
      </div>

      {/* Stat Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon stat-blue">👥</div>
          <div className="admin-stat-info">
            <h2>{stats.totalUsers}</h2>
            <p>Total Users</p>
            <span className="admin-stat-sub">{jobSeekers} Seekers · {employers} Employers</span>
          </div>
          <MiniSparkline color="#4361ee" />
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon stat-green">💼</div>
          <div className="admin-stat-info">
            <h2>{stats.totalJobs}</h2>
            <p>Total Jobs</p>
            <span className="admin-stat-sub">{stats.activeJobs} Active · {stats.expiredJobs} Expired</span>
          </div>
          <MiniSparkline color="#10b981" />
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon stat-orange">📄</div>
          <div className="admin-stat-info">
            <h2>{stats.totalApplications}</h2>
            <p>Total Applications</p>
          </div>
          <MiniSparkline color="#f59e0b" />
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon stat-purple">🆕</div>
          <div className="admin-stat-info">
            <h2>{stats.newUsersThisMonth}</h2>
            <p>New Users</p>
            <span className="admin-stat-sub">This Month</span>
          </div>
          <MiniSparkline color="#8b5cf6" />
        </div>
      </div>

      {/* Charts Row */}
      <div className="admin-charts-row">
        {/* Area Chart — New Users per Month */}
        <div className="admin-chart-card">
          <div className="admin-chart-header">
            <h3>New Users (Last 6 Months)</h3>
            <span className="admin-chart-badge">6 Months</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={usersMonthly}>
              <defs>
                <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4361ee" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#4361ee" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" fontSize={11} tick={{ fill: "#9ca3af" }} />
              <YAxis fontSize={11} tick={{ fill: "#9ca3af" }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="users"
                stroke="#4361ee"
                strokeWidth={2}
                fill="url(#userGrad)"
                dot={{ fill: "#4361ee", r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart — Applications per Month */}
        <div className="admin-chart-card">
          <div className="admin-chart-header">
            <h3>Applications (Last 6 Months)</h3>
            <span className="admin-chart-badge">6 Months</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={appsMonthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" fontSize={11} tick={{ fill: "#9ca3af" }} />
              <YAxis fontSize={11} tick={{ fill: "#9ca3af" }} />
              <Tooltip />
              <Bar dataKey="applications" fill="#10b981" radius={[4, 4, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart — Categories */}
      <div className="admin-chart-card admin-chart-pie-card">
        <h3>Top Job Categories</h3>
        <div className="admin-pie-layout">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="admin-pie-legend">
            {categoryData.map((cat, index) => (
              <div key={index} className="admin-pie-legend-item">
                <span
                  className="admin-pie-dot"
                  style={{ background: PIE_COLORS[index % PIE_COLORS.length] }}
                ></span>
                <span className="admin-pie-label">{cat.name}</span>
                <span className="admin-pie-pct">
                  {totalCatCount > 0
                    ? Math.round((cat.value / totalCatCount) * 100)
                    : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
