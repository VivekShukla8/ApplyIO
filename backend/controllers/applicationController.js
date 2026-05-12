import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Application } from "../models/applicationSchema.js";
import { Job } from "../models/jobSchema.js";
import cloudinary from "cloudinary";
import extractPdfText from "../utils/extractPdfText.js";
import screenResume from "../utils/screenResume.js";

export const postApplication = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Employer") {
    return next(
      new ErrorHandler("Employer not allowed to access this resource.", 400)
    );
  }
  
  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Resume File Required!", 400));
  }

  const { resume } = req.files;
  const allowedFormats = ["application/pdf"];
  if (!allowedFormats.includes(resume.mimetype)) {
    return next(
      new ErrorHandler("Invalid file type. Please upload a PDF file.", 400)
    );
  }
  
  try {
    const cloudinaryResponse = await cloudinary.uploader.upload(
      resume.tempFilePath,
      {
        resource_type: "image",
        folder: "resumes",
      }
    );
    console.log("[UPLOAD] Cloudinary URL:", cloudinaryResponse.secure_url);

    if (!cloudinaryResponse || cloudinaryResponse.error) {
      console.error(
        "Cloudinary Error:",
        cloudinaryResponse.error || "Unknown Cloudinary error"
      );
      return next(new ErrorHandler("Failed to upload Resume to Cloudinary", 500));
    }
    
    const { name, email, coverLetter, phone, address, jobId } = req.body;
    const applicantID = {
      user: req.user._id,
      role: "Job Seeker",
    };
    
    if (!jobId) {
      return next(new ErrorHandler("Job not found!", 404));
    }
    
    const jobDetails = await Job.findById(jobId);
    if (!jobDetails) {
      return next(new ErrorHandler("Job not found!", 404));
    }

    const employerID = {
      user: jobDetails.postedBy,
      role: "Employer",
    };
    
    if (
      !name ||
      !email ||
      !coverLetter ||
      !phone ||
      !address ||
      !applicantID ||
      !employerID ||
      !resume
    ) {
      return next(new ErrorHandler("Please fill all fields.", 400));
    }
    
    const application = await Application.create({
      name,
      email,
      coverLetter,
      phone,
      address,
      applicantID,
      employerID,
      jobId,
      resume: {
        public_id: cloudinaryResponse.public_id,
        url: cloudinaryResponse.secure_url,
      },
      statusHistory: [
        {
          status: "Applied",
          changedAt: new Date(),
          changedBy: req.user._id,
        },
      ],
    });
    
    // Send success response IMMEDIATELY — candidate doesn't wait for AI
    res.status(200).json({
      success: true,
      message: "Application Submitted!",
      application,
    });

    // Run AI screening in BACKGROUND after response is sent
    const io = req.app.get("io");
    const jobSeekerId = req.user._id.toString();

    setImmediate(async () => {
      try {
        console.log(`[AI Screening] Starting for application ${application._id}`);

        // Extract text from the uploaded PDF
        const extraction = await extractPdfText(cloudinaryResponse.secure_url);

        if (!extraction.success) {
          // PDF extraction failed — save error and stop
          await Application.findByIdAndUpdate(application._id, {
            "aiScreening.isScreened": false,
            "aiScreening.screeningError": extraction.error,
          });
          console.log(`[AI Screening] PDF extraction failed: ${extraction.error}`);

          // Notify job seeker about failure
          io.to(jobSeekerId).emit("notification", {
            message: `AI screening failed for your application to "${jobDetails.title}". The employer can still review it manually.`,
            type: "warning",
            applicationId: application._id,
            jobTitle: jobDetails.title,
            timestamp: new Date(),
          });
          return;
        }

        // Run Gemini screening
        const screeningResult = await screenResume({
          resumeText: extraction.text,
          jobDetails: {
            title: jobDetails.title,
            description: jobDetails.description,
            skills: jobDetails.skills || [],
            location: jobDetails.location,
          },
        });

        if (screeningResult.success) {
          // Save full results to application
          await Application.findByIdAndUpdate(application._id, {
            aiScreening: {
              isScreened: true,
              screenedAt: new Date(),
              ...screeningResult.data,
            },
          });
          console.log(
            `[AI Screening] Complete for ${application._id}: Score ${screeningResult.data.totalScore}`
          );

          // Notify job seeker about successful screening
          io.to(jobSeekerId).emit("notification", {
            message: `AI screening complete for your application to "${jobDetails.title}"! Your match score: ${screeningResult.data.totalScore}/100 (${screeningResult.data.grade})`,
            type: "success",
            applicationId: application._id,
            jobTitle: jobDetails.title,
            timestamp: new Date(),
          });
        } else {
          // Gemini call failed — save error message
          await Application.findByIdAndUpdate(application._id, {
            "aiScreening.isScreened": false,
            "aiScreening.screeningError": screeningResult.error,
          });
          console.log(`[AI Screening] Gemini failed: ${screeningResult.error}`);

          // Notify job seeker about failure
          io.to(jobSeekerId).emit("notification", {
            message: `AI screening couldn't be completed for your application to "${jobDetails.title}". Don't worry — the employer can still review your application.`,
            type: "warning",
            applicationId: application._id,
            jobTitle: jobDetails.title,
            timestamp: new Date(),
          });
        }
      } catch (bgError) {
        console.error("[AI Screening] Background error:", bgError.message);
        // Application is already saved — this is non-critical
        try {
          await Application.findByIdAndUpdate(application._id, {
            "aiScreening.isScreened": false,
            "aiScreening.screeningError": bgError.message,
          });
        } catch (saveErr) {
          console.error("[AI Screening] Failed to save error:", saveErr.message);
        }
      }
    });

  } catch (error) {
    // Handle Cloudinary specific errors
    if (error.message && error.message.includes("api_key")) {
      console.error("Cloudinary API key error:", error.message);
      return next(new ErrorHandler("File upload service configuration error", 500));
    }
    
    // Handle any other errors
    return next(error);
  }
});

export const employerGetAllApplications = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role === "Job Seeker") {
      return next(
        new ErrorHandler("Job Seeker not allowed to access this resource.", 400)
      );
    }
    const { _id } = req.user;
    const applications = await Application.find({ "employerID.user": _id })
      .populate("jobId")
      .sort({ "aiScreening.totalScore": -1 });
    res.status(200).json({
      success: true,
      applications,
    });
  }
);

export const jobseekerGetAllApplications = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role === "Employer") {
      return next(
        new ErrorHandler("Employer not allowed to access this resource.", 400)
      );
    }
    const { _id } = req.user;
    const applications = await Application.find({ "applicantID.user": _id })
      .populate("jobId");
    res.status(200).json({
      success: true,
      applications,
    });
  }
);

export const jobseekerDeleteApplication = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role === "Employer") {
      return next(
        new ErrorHandler("Employer not allowed to access this resource.", 400)
      );
    }
    const { id } = req.params;
    const application = await Application.findById(id);
    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }
    await application.deleteOne();
    res.status(200).json({
      success: true,
      message: "Application Deleted!",
    });
  }
);

export const updateApplicationStatus = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role !== "Employer") {
      return next(
        new ErrorHandler("Only Employers can update application status.", 400)
      );
    }

    const { id } = req.params;
    const { status } = req.body;

    // Validate the new status value
    const allowedStatuses = [
      "Applied",
      "Under Review",
      "Shortlisted",
      "Accepted",
      "Rejected",
    ];
    if (!status || !allowedStatuses.includes(status)) {
      return next(
        new ErrorHandler(
          `Invalid status. Allowed values: ${allowedStatuses.join(", ")}`,
          400
        )
      );
    }

    const application = await Application.findById(id);
    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }

    // Ownership check: employer can only update applications for their own jobs
    if (application.employerID.user.toString() !== req.user._id.toString()) {
      return next(
        new ErrorHandler(
          "You are not authorized to update this application's status.",
          403
        )
      );
    }

    // Push the old status into statusHistory before updating
    application.statusHistory.push({
      status: application.status,
      changedAt: new Date(),
      changedBy: req.user._id,
    });

    // Update to new status
    application.status = status;
    await application.save();

    // Populate jobId to get the job title for the notification
    await application.populate("jobId");

    // Emit real-time notification to the job seeker
    const io = req.app.get("io");
    const jobSeekerId = application.applicantID.user.toString();
    const jobTitle = application.jobId ? application.jobId.title : "a job";

    io.to(jobSeekerId).emit("notification", {
      message: `Your application for "${jobTitle}" has been updated to: ${status}`,
      status: status,
      applicationId: application._id,
      jobTitle: jobTitle,
      timestamp: new Date(),
    });

    res.status(200).json({
      success: true,
      message: "Application status updated successfully!",
      application,
    });
  }
);

// Re-screen an application (employer retry)
export const rescreenApplication = catchAsyncErrors(
  async (req, res, next) => {
    const { role } = req.user;
    if (role !== "Employer") {
      return next(
        new ErrorHandler("Only Employers can re-screen applications.", 400)
      );
    }

    const { id } = req.params;
    const application = await Application.findById(id).populate("jobId");

    if (!application) {
      return next(new ErrorHandler("Application not found!", 404));
    }

    // Ownership check
    if (application.employerID.user.toString() !== req.user._id.toString()) {
      return next(
        new ErrorHandler("You are not authorized to re-screen this application.", 403)
      );
    }

    // Get resume URL
    const resumeUrl = application.resume?.url || application.resume;
    if (!resumeUrl) {
      return next(new ErrorHandler("No resume found for this application.", 400));
    }

    // Extract text from the stored resume PDF
    const extraction = await extractPdfText(resumeUrl);

    if (!extraction.success) {
      return next(
        new ErrorHandler(`PDF extraction failed: ${extraction.error}`, 400)
      );
    }

    // Run screening
    const job = application.jobId;
    const screeningResult = await screenResume({
      resumeText: extraction.text,
      jobDetails: {
        title: job.title,
        description: job.description,
        skills: job.skills || [],
        location: job.location,
      },
    });

    if (!screeningResult.success) {
      return next(
        new ErrorHandler(`AI Screening failed: ${screeningResult.error}`, 500)
      );
    }

    // Update application with fresh results
    const updated = await Application.findByIdAndUpdate(
      application._id,
      {
        aiScreening: {
          isScreened: true,
          screenedAt: new Date(),
          screeningError: undefined,
          ...screeningResult.data,
        },
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Re-screening completed successfully!",
      application: updated,
    });
  }
);

// Proxy endpoint to serve resume PDF
export const getResumeFile = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;
  const application = await Application.findById(id);
  if (!application) {
    return next(new ErrorHandler("Application not found!", 404));
  }

  let resumeUrl = application.resume?.url;
  const publicId = application.resume?.public_id;
  console.log("[RESUME PROXY] public_id:", publicId, "stored url:", resumeUrl);

  if (!resumeUrl) {
    return next(new ErrorHandler("Resume not found!", 404));
  }

  // If URL contains /raw/upload/, convert to /image/upload/ for public access
  if (resumeUrl.includes("/raw/upload/")) {
    resumeUrl = resumeUrl.replace("/raw/upload/", "/image/upload/");
    console.log("[RESUME PROXY] Converted to image URL:", resumeUrl);
  }

  try {
    console.log("[RESUME PROXY] Fetching:", resumeUrl);
    const pdfResponse = await fetch(resumeUrl);
    console.log("[RESUME PROXY] Status:", pdfResponse.status);

    if (!pdfResponse.ok) {
      return next(new ErrorHandler(`Resume fetch failed (${pdfResponse.status})`, 502));
    }

    const arrayBuffer = await pdfResponse.arrayBuffer();
    console.log("[RESUME PROXY] Size:", arrayBuffer.byteLength, "bytes");

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="resume-${id}.pdf"`);
    res.setHeader("Content-Length", arrayBuffer.byteLength);
    res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    console.error("[RESUME PROXY] Error:", error.message);
    return next(new ErrorHandler("Failed to retrieve resume", 500));
  }
});
