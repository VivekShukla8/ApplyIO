import express from "express";
import {
  login,
  register,
  logout,
  getUser,
  refreshToken,
  updateProfile,
  getActiveSessions,
  logoutSession,
} from "../controllers/userController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken); // No auth — uses refresh token cookie
router.get("/logout", isAuthenticated, logout);
router.get("/getuser", isAuthenticated, getUser);
router.put("/update-profile", isAuthenticated, updateProfile);
router.get("/sessions", isAuthenticated, getActiveSessions);
router.delete("/sessions/:sessionId", isAuthenticated, logoutSession);

export default router;
