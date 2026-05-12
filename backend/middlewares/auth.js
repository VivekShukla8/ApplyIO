import { User } from "../models/userSchema.js";
import { catchAsyncErrors } from "./catchAsyncError.js";
import ErrorHandler from "./error.js";
import jwt from "jsonwebtoken";

export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const { accessToken } = req.cookies;

  if (!accessToken) {
    return res.status(401).json({
      success: false,
      message: "User Not Authorized",
      tokenExpired: true,
    });
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new ErrorHandler("User not found", 404));
    }

    // Check if the user account has been suspended by an admin
    if (user.isSuspended) {
      return next(
        new ErrorHandler("Your account has been suspended. Contact support.", 403)
      );
    }

    // Verify the session still exists (supports remote logout)
    const sessionExists = user.sessions.some(
      (s) => s.sessionId === decoded.sessionId
    );
    if (!sessionExists) {
      return res.status(401).json({
        success: false,
        message: "Session has been terminated. Please login again.",
        tokenExpired: true,
      });
    }

    req.user = user;
    req.sessionId = decoded.sessionId;
    next();
  } catch (err) {
    // Token expired or invalid — tell frontend to try refresh
    return res.status(401).json({
      success: false,
      message: "Token expired",
      tokenExpired: true,
    });
  }
});

// Role-based authorization middleware
// Usage: isAuthorized("Admin") or isAuthorized("Admin", "Employer")
export const isAuthorized = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Role (${req.user.role}) is not allowed to access this resource`,
          403
        )
      );
    }
    next();
  };
};
