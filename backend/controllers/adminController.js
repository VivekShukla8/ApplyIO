import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { User } from "../models/userSchema.js";
import { Job } from "../models/jobSchema.js";
import { Application } from "../models/applicationSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { invalidateCache } from "../utils/redisCache.js";

/**
 * GET /api/v1/admin/users
 * Fetch all users (excluding password) with pagination and role filter
 */
export const getAllUsers = catchAsyncErrors(async (req, res, next) => {
  const { page = 1, limit = 20, role } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const filter = {};
  if (role && ["Job Seeker", "Employer", "Admin"].includes(role)) {
    filter.role = role;
  }

  const [users, totalUsers] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalUsers / limitNum);

  res.status(200).json({
    success: true,
    users,
    totalUsers,
    totalPages,
    currentPage: pageNum,
  });
});

/**
 * PATCH /api/v1/admin/users/:id/suspend
 * Toggle user.isSuspended (true/false)
 * Admin cannot suspend another Admin
 */
export const suspendUser = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  if (user.role === "Admin") {
    return next(new ErrorHandler("Cannot suspend an Admin user", 403));
  }

  user.isSuspended = !user.isSuspended;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: `User ${user.isSuspended ? "suspended" : "unsuspended"} successfully`,
    user,
  });
});

/**
 * DELETE /api/v1/admin/users/:id
 * Delete any non-admin user and cascade delete their jobs + applications
 */
export const deleteUser = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  if (user.role === "Admin") {
    return next(new ErrorHandler("Cannot delete an Admin user", 403));
  }

  // Cascade delete: remove all jobs posted by this user and their applications
  const userJobs = await Job.find({ postedBy: id });
  const jobIds = userJobs.map((job) => job._id);

  await Promise.all([
    // Delete applications for jobs posted by this user
    Application.deleteMany({ jobId: { $in: jobIds } }),
    // Delete applications submitted by this user
    Application.deleteMany({ "applicantID.user": id }),
    // Delete all jobs posted by this user
    Job.deleteMany({ postedBy: id }),
    // Delete the user
    User.findByIdAndDelete(id),
  ]);

  // Invalidate job caches since jobs were deleted
  if (jobIds.length > 0) {
    await invalidateCache("jobs:*");
  }

  res.status(200).json({
    success: true,
    message: "User and all associated data deleted successfully",
  });
});

/**
 * GET /api/v1/admin/jobs
 * Fetch ALL jobs (including expired) with pagination
 * Populate postedBy with employer name and email
 * Filter by expired status
 */
export const getAllJobsAdmin = catchAsyncErrors(async (req, res, next) => {
  const { page = 1, limit = 20, expired } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const filter = {};
  if (expired === "true") filter.expired = true;
  if (expired === "false") filter.expired = false;

  const [jobs, totalJobs] = await Promise.all([
    Job.find(filter)
      .populate("postedBy", "name email")
      .sort({ jobPostedOn: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Job.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalJobs / limitNum);

  res.status(200).json({
    success: true,
    jobs,
    totalJobs,
    totalPages,
    currentPage: pageNum,
  });
});

/**
 * DELETE /api/v1/admin/jobs/:id
 * Admin can delete any job regardless of who posted it
 * Also deletes all applications for that job
 */
export const deleteJobAdmin = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const job = await Job.findById(id);
  if (!job) {
    return next(new ErrorHandler("Job not found", 404));
  }

  await Promise.all([
    Application.deleteMany({ jobId: id }),
    Job.findByIdAndDelete(id),
  ]);

  // Invalidate job caches
  await invalidateCache("jobs:*");

  res.status(200).json({
    success: true,
    message: "Job and all associated applications deleted successfully",
  });
});

/**
 * GET /api/v1/admin/stats
 * Platform-wide analytics using MongoDB aggregations
 * Returns: user stats, job stats, application stats, monthly trends, top categories
 */
export const getPlatformStats = catchAsyncErrors(async (req, res, next) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [
    totalUsers,
    usersByRole,
    totalJobs,
    activeJobs,
    expiredJobs,
    totalApplications,
    newUsersPerMonth,
    applicationsPerMonth,
    topCategories,
  ] = await Promise.all([
    // 1. Total users
    User.countDocuments(),
    // 2. Users grouped by role
    User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]),
    // 3. Total jobs
    Job.countDocuments(),
    // 4. Active jobs
    Job.countDocuments({ expired: false }),
    // 5. Expired jobs
    Job.countDocuments({ expired: true }),
    // 6. Total applications
    Application.countDocuments(),
    // 7. New users per month (last 6 months)
    User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    // 8. Applications per month (last 6 months)
    Application.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    // 9. Top 5 job categories by number of listings
    Job.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  // Get new users this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const newUsersThisMonth = await User.countDocuments({
    createdAt: { $gte: startOfMonth },
  });

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      usersByRole,
      totalJobs,
      activeJobs,
      expiredJobs,
      totalApplications,
      newUsersThisMonth,
      newUsersPerMonth,
      applicationsPerMonth,
      topCategories,
    },
  });
});
