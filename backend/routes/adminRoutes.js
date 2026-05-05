import express from "express";
import {
  getAllUsers,
  suspendUser,
  deleteUser,
  getAllJobsAdmin,
  deleteJobAdmin,
  getPlatformStats,
} from "../controllers/adminController.js";
import { isAuthenticated, isAuthorized } from "../middlewares/auth.js";

const router = express.Router();

// All admin routes require authentication + Admin role
router.use(isAuthenticated, isAuthorized("Admin"));

router.get("/users", getAllUsers);
router.patch("/users/:id/suspend", suspendUser);
router.delete("/users/:id", deleteUser);
router.get("/jobs", getAllJobsAdmin);
router.delete("/jobs/:id", deleteJobAdmin);
router.get("/stats", getPlatformStats);

export default router;
