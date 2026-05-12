import crypto from "crypto";
import bcrypt from "bcryptjs";
import { parseUserAgent } from "./parseUserAgent.js";

/**
 * Creates a new session, generates access + refresh tokens,
 * sets them as HttpOnly cookies, and returns JSON response.
 *
 * Device limit: max 1 desktop + 1 mobile session per user.
 * If a session of the same device type already exists, it gets replaced.
 */
export const sendToken = async (user, statusCode, res, req, message) => {
  // Parse device info from User-Agent + Client Hints
  const ua = req.headers["user-agent"] || "";
  const platformVersion = req.headers["sec-ch-ua-platform-version"] || "";
  const deviceInfo = parseUserAgent(ua, platformVersion);
  const ip = req.ip || req.connection?.remoteAddress || "Unknown";

  // Generate unique session ID
  const sessionId = crypto.randomUUID();

  // Generate tokens
  const accessToken = user.getAccessToken(sessionId);
  const refreshToken = user.getRefreshToken(sessionId);

  // Hash the refresh token for secure storage
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

  // Remove any existing session of the same device type (enforce 1 desktop + 1 mobile)
  user.sessions = user.sessions.filter(
    (session) => session.deviceType !== deviceInfo.deviceType
  );

  // Add the new session
  user.sessions.push({
    sessionId,
    refreshTokenHash,
    deviceType: deviceInfo.deviceType,
    browser: deviceInfo.browser,
    os: deviceInfo.os,
    ip,
    lastActive: new Date(),
    createdAt: new Date(),
  });

  await user.save({ validateBeforeSave: false });

  // Set access token cookie (short-lived, available on all paths)
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 15 * 60 * 1000, // 15 minutes
    path: "/",
  });

  // Set refresh token cookie (long-lived, restricted path)
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/",
  });

  // Sanitize user for response (exclude password and session secrets)
  const userResponse = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    success: true,
    user: userResponse,
    message,
  });
};
