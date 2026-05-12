import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { User } from "../models/userSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { sendToken } from "../utils/jwtToken.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// ─── Register ────────────────────────────────────────────────
export const register = catchAsyncErrors(async (req, res, next) => {
  const { name, email, phone, password, role } = req.body;
  if (!name || !email || !phone || !password || !role) {
    return next(new ErrorHandler("Please fill full form !"));
  }
  // Prevent public admin registration — admins are seeded only
  if (role === "Admin") {
    return next(new ErrorHandler("Admin registration is not allowed!", 403));
  }
  const isEmail = await User.findOne({ email });
  if (isEmail) {
    return next(new ErrorHandler("Email already registered !"));
  }
  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
  });
  await sendToken(user, 201, res, req, "User Registered Successfully !");
});

// ─── Login ───────────────────────────────────────────────────
export const login = catchAsyncErrors(async (req, res, next) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return next(new ErrorHandler("Please provide email, password and role !"));
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new ErrorHandler("Invalid Email Or Password.", 400));
  }
  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid Email Or Password !", 400));
  }
  if (user.role !== role) {
    return next(
      new ErrorHandler(`User with provided email and ${role} not found !`, 404)
    );
  }
  if (user.isSuspended) {
    return next(
      new ErrorHandler("Your account has been suspended. Please contact support.", 403)
    );
  }
  // sendToken handles session creation & device limit enforcement
  await sendToken(user, 200, res, req, "User Logged In Successfully !");
});

// ─── Logout ──────────────────────────────────────────────────
export const logout = catchAsyncErrors(async (req, res, next) => {
  // Remove the current session from DB
  if (req.user && req.sessionId) {
    req.user.sessions = req.user.sessions.filter(
      (s) => s.sessionId !== req.sessionId
    );
    await req.user.save({ validateBeforeSave: false });
  }

  // Clear both cookies
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  };

  res
    .status(200)
    .cookie("accessToken", "", { ...cookieOptions, expires: new Date(0) })
    .cookie("refreshToken", "", { ...cookieOptions, expires: new Date(0) })
    .json({
      success: true,
      message: "Logged Out Successfully !",
    });
});

// ─── Refresh Token ───────────────────────────────────────────
export const refreshToken = catchAsyncErrors(async (req, res, next) => {
  const { refreshToken: token } = req.cookies;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "No refresh token provided",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token. Please login again.",
    });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User not found",
    });
  }

  // Find the session matching this refresh token
  const session = user.sessions.find((s) => s.sessionId === decoded.sessionId);
  if (!session) {
    return res.status(401).json({
      success: false,
      message: "Session not found. Please login again.",
    });
  }

  // Verify the refresh token hash matches
  const isValidToken = await bcrypt.compare(token, session.refreshTokenHash);
  if (!isValidToken) {
    // Possible token theft — invalidate all sessions for safety
    user.sessions = [];
    await user.save({ validateBeforeSave: false });
    return res.status(401).json({
      success: false,
      message: "Token reuse detected. All sessions invalidated. Please login again.",
    });
  }

  // Token rotation: generate new tokens
  const newAccessToken = user.getAccessToken(decoded.sessionId);
  const newRefreshToken = user.getRefreshToken(decoded.sessionId);

  // Update session with new refresh token hash and lastActive
  session.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
  session.lastActive = new Date();
  await user.save({ validateBeforeSave: false });

  // Set new cookies
  const cookieBase = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  };

  res
    .cookie("accessToken", newAccessToken, {
      ...cookieBase,
      maxAge: 15 * 60 * 1000,
      path: "/",
    })
    .cookie("refreshToken", newRefreshToken, {
      ...cookieBase,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    })
    .status(200)
    .json({
      success: true,
      message: "Token refreshed",
    });
});

// ─── Get User ────────────────────────────────────────────────
export const getUser = catchAsyncErrors((req, res, next) => {
  const user = req.user;
  const sanitizedUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };

  res.status(200).json({
    success: true,
    user: sanitizedUser,
  });
});

// ─── Update Profile ──────────────────────────────────────────
export const updateProfile = catchAsyncErrors(async (req, res, next) => {
  const { name, phone } = req.body;
  const updateData = {};

  if (name) {
    if (name.length < 3 || name.length > 30) {
      return next(new ErrorHandler("Name must be between 3 and 30 characters", 400));
    }
    updateData.name = name;
  }

  if (phone) {
    updateData.phone = phone;
  }

  if (Object.keys(updateData).length === 0) {
    return next(new ErrorHandler("Nothing to update", 400));
  }

  const user = await User.findByIdAndUpdate(req.user._id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

// ─── Get Active Sessions ────────────────────────────────────
export const getActiveSessions = catchAsyncErrors(async (req, res, next) => {
  const user = req.user;
  const currentSessionId = req.sessionId;

  const sessions = user.sessions.map((session) => ({
    sessionId: session.sessionId,
    deviceType: session.deviceType,
    browser: session.browser,
    os: session.os,
    ip: session.ip,
    lastActive: session.lastActive,
    createdAt: session.createdAt,
    isCurrent: session.sessionId === currentSessionId,
  }));

  res.status(200).json({
    success: true,
    sessions,
    maxSessions: { desktop: 1, mobile: 1 },
  });
});

// ─── Logout Specific Session (Remote Logout) ────────────────
export const logoutSession = catchAsyncErrors(async (req, res, next) => {
  const { sessionId } = req.params;

  if (sessionId === req.sessionId) {
    return next(
      new ErrorHandler("Cannot remotely logout current session. Use the regular logout.", 400)
    );
  }

  const sessionIndex = req.user.sessions.findIndex(
    (s) => s.sessionId === sessionId
  );

  if (sessionIndex === -1) {
    return next(new ErrorHandler("Session not found", 404));
  }

  req.user.sessions.splice(sessionIndex, 1);
  await req.user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Device logged out successfully",
  });
});