import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { Job } from "../models/jobSchema.js";
import ErrorHandler from "../middlewares/error.js";
import { getCache, setCache, invalidateCache } from "../utils/redisCache.js";

export const getAllJobs = catchAsyncErrors(async (req, res, next) => {
  const {
    search,
    category,
    location,
    salaryMin,
    salaryMax,
    page = 1,
    limit = 12,
  } = req.query;

  // Build a unique cache key from query params
  const cacheKey = "jobs:" + JSON.stringify(req.query);

  // Check cache FIRST before hitting MongoDB
  const cached = await getCache(cacheKey);
  if (cached) {
    return res.status(200).json({ success: true, ...cached, fromCache: true });
  }

  // Always filter out expired jobs
  const query = { expired: false };

  // Text search on title or description
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { companyName: { $regex: search, $options: "i" } },
    ];
  }

  // Category filter (exact match)
  if (category) {
    query.category = category;
  }

  // Location filter (case-insensitive partial match)
  if (location) {
    query.location = { $regex: location, $options: "i" };
  }

  // Salary range filter
  if (salaryMin || salaryMax) {
    const salaryConditions = [];
    const fixedCondition = {};
    const rangeFromCondition = {};
    const rangeToCondition = {};

    if (salaryMin) {
      fixedCondition.fixedSalary = { ...fixedCondition.fixedSalary, $gte: Number(salaryMin) };
      rangeFromCondition.salaryFrom = { $gte: Number(salaryMin) };
    }
    if (salaryMax) {
      fixedCondition.fixedSalary = { ...fixedCondition.fixedSalary, $lte: Number(salaryMax) };
      rangeToCondition.salaryTo = { $lte: Number(salaryMax) };
    }

    salaryConditions.push(fixedCondition);
    salaryConditions.push({ ...rangeFromCondition, ...rangeToCondition });

    // Merge with existing $or if search is also present
    if (query.$or) {
      query.$and = [
        { $or: query.$or },
        { $or: salaryConditions },
      ];
      delete query.$or;
    } else {
      query.$or = salaryConditions;
    }
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(50, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, totalJobs] = await Promise.all([
    Job.find(query).sort({ jobPostedOn: -1 }).skip(skip).limit(limitNum),
    Job.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalJobs / limitNum);

  // Store results in cache (5 minute TTL)
  const responseData = { jobs, totalJobs, totalPages, currentPage: pageNum };
  await setCache(cacheKey, responseData, 300);

  res.status(200).json({
    success: true,
    ...responseData,
    fromCache: false,
  });
});

export const getJobMeta = catchAsyncErrors(async (req, res, next) => {
  const [categories, locations] = await Promise.all([
    Job.distinct("category", { expired: false }),
    Job.distinct("location", { expired: false }),
  ]);

  res.status(200).json({
    success: true,
    categories,
    locations,
  });
});

export const postJob = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(
      new ErrorHandler("Job Seeker not allowed to access this resource.", 400)
    );
  }
  const {
    title,
    companyName,
    description,
    category,
    country,
    city,
    location,
    fixedSalary,
    salaryFrom,
    salaryTo,
    skills,
  } = req.body;

  if (!title || !companyName || !description || !category || !country || !city || !location) {
    return next(new ErrorHandler("Please provide full job details.", 400));
  }

  if ((!salaryFrom || !salaryTo) && !fixedSalary) {
    return next(
      new ErrorHandler(
        "Please either provide fixed salary or ranged salary.",
        400
      )
    );
  }

  if (salaryFrom && salaryTo && fixedSalary) {
    return next(
      new ErrorHandler("Cannot Enter Fixed and Ranged Salary together.", 400)
    );
  }

  // Parse skills: accept comma-separated string or array
  const parsedSkills = Array.isArray(skills)
    ? skills.map((s) => s.trim()).filter(Boolean)
    : typeof skills === "string"
    ? skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const postedBy = req.user._id;
  const job = await Job.create({
    title,
    companyName,
    description,
    category,
    country,
    city,
    location,
    fixedSalary,
    salaryFrom,
    salaryTo,
    postedBy,
    skills: parsedSkills,
  });

  // Invalidate all job listing caches
  await invalidateCache("jobs:*");

  res.status(200).json({
    success: true,
    message: "Job Posted Successfully!",
    job,
  });
});

export const getMyJobs = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(
      new ErrorHandler("Job Seeker not allowed to access this resource.", 400)
    );
  }
  const myJobs = await Job.find({ postedBy: req.user._id });
  res.status(200).json({
    success: true,
    myJobs,
  });
});

export const updateJob = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(
      new ErrorHandler("Job Seeker not allowed to access this resource.", 400)
    );
  }
  const { id } = req.params;
  let job = await Job.findById(id);
  if (!job) {
    return next(new ErrorHandler("OOPS! Job not found.", 404));
  }

  // Ownership check: employers can only edit their own jobs
  if (job.postedBy.toString() !== req.user._id.toString()) {
    return next(
      new ErrorHandler("You are not authorized to update this job.", 403)
    );
  }

  job = await Job.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });

  // Invalidate all job listing caches
  await invalidateCache("jobs:*");

  res.status(200).json({
    success: true,
    message: "Job Updated!",
    job,
  });
});

export const deleteJob = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(
      new ErrorHandler("Job Seeker not allowed to access this resource.", 400)
    );
  }
  const { id } = req.params;
  const job = await Job.findById(id);
  if (!job) {
    return next(new ErrorHandler("OOPS! Job not found.", 404));
  }
  await job.deleteOne();

  // Invalidate all job listing caches
  await invalidateCache("jobs:*");

  res.status(200).json({
    success: true,
    message: "Job Deleted!",
  });
});

export const getSingleJob = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  try {
    const job = await Job.findById(id);
    if (!job) {
      return next(new ErrorHandler("Job not found.", 404));
    }
    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    return next(new ErrorHandler(`Invalid ID / CastError`, 404));
  }
});
