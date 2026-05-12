import React, { useContext, useEffect } from "react";
import "./App.css";
import { Context } from "./main";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import axiosInstance from "./utils/axiosInstance";
import Navbar from "./components/Layout/Navbar";
import Footer from "./components/Layout/Footer";
import Home from "./components/Home/Home";
import Jobs from "./components/Job/Jobs";
import JobDetails from "./components/Job/JobDetails";
import Application from "./components/Application/Application";
import MyApplications from "./components/Application/MyApplications";
import PostJob from "./components/Job/PostJob";
import NotFound from "./components/NotFound/NotFound";
import MyJobs from "./components/Job/MyJobs";
import Profile from "./components/Profile/Profile";
import useSocket from "./hooks/useSocket";

// Admin components
import AdminLayout from "./components/Admin/AdminLayout";
import AdminDashboard from "./components/Admin/AdminDashboard";
import UsersManagement from "./components/Admin/UsersManagement";
import JobsManagement from "./components/Admin/JobsManagement";

const App = () => {
  const { isAuthorized, setIsAuthorized, setUser, user, addNotification } =
    useContext(Context);

  // Fetch user on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axiosInstance.get("/user/getuser");
        setUser(response.data.user);
        setIsAuthorized(true);
      } catch (error) {
        setIsAuthorized(false);
      }
    };
    fetchUser();
  }, []);

  // Listen for forced logout from Axios interceptor
  useEffect(() => {
    const handleForcedLogout = () => {
      setUser({});
      setIsAuthorized(false);
      toast.error("Session expired. Please login again.");
    };

    window.addEventListener("auth:logout", handleForcedLogout);
    return () => window.removeEventListener("auth:logout", handleForcedLogout);
  }, [setUser, setIsAuthorized]);

  // Connect socket when user is logged in
  const socketRef = useSocket(user && user._id ? user._id : null);

  // Listen for notifications from socket
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNotification = (notification) => {
      // Add to notification state
      addNotification(notification);
      // Show toast immediately
      toast.success(notification.message, {
        duration: 5000,
        style: {
          borderLeft: `4px solid ${
            notification.status === "Accepted"
              ? "#22c55e"
              : notification.status === "Rejected"
              ? "#ef4444"
              : notification.status === "Shortlisted"
              ? "#f59e0b"
              : "#3b82f6"
          }`,
        },
      });
    };

    socket.on("notification", handleNotification);

    return () => {
      socket.off("notification", handleNotification);
    };
  }, [socketRef.current, addNotification]);

  // Determine if admin layout should hide navbar/footer
  const isAdmin = user && user.role === "Admin";

  return (
    <>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Home />} />
          <Route path="/job/getall" element={<Jobs />} />
          <Route path="/job/:id" element={<JobDetails />} />
          <Route path="/application/:id" element={<Application />} />
          <Route path="/applications/me" element={<MyApplications />} />
          <Route path="/job/post" element={<PostJob />} />
          <Route path="/job/me" element={<MyJobs />} />
          <Route path="/profile" element={<Profile />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UsersManagement />} />
            <Route path="jobs" element={<JobsManagement />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
        {/* Hide footer on admin pages */}
        {!isAdmin && <Footer />}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              fontSize: "14px",
              fontWeight: 500,
              borderRadius: "10px",
              padding: "12px 18px",
              maxWidth: "480px",
            },
            error: {
              duration: 6000,
              style: {
                background: "#fef2f2",
                color: "#dc2626",
                border: "1px solid #fecaca",
              },
            },
            success: {
              style: {
                background: "#f0fdf4",
                color: "#16a34a",
                border: "1px solid #bbf7d0",
              },
            },
          }}
        />
      </BrowserRouter>
    </>
  );
};

export default App;
