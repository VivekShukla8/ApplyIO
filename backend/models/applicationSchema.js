import mongoose from "mongoose";
import validator from "validator";

const applicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please enter your Name!"],
    minLength: [3, "Name must contain at least 3 Characters!"],
    maxLength: [30, "Name cannot exceed 30 Characters!"],
  },
  email: {
    type: String,
    required: [true, "Please enter your Email!"],
    validate: [validator.isEmail, "Please provide a valid Email!"],
  },
  coverLetter: {
    type: String,
    required: [true, "Please provide a cover letter!"],
  },
  phone: {
    type: Number,
    required: [true, "Please enter your Phone Number!"],
  },
  address: {
    type: String,
    required: [true, "Please enter your Address!"],
  },
  resume: {
    public_id: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
  },
  applicantID: {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["Job Seeker"],
      required: true,
    },
  },
  employerID: {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["Employer"],
      required: true,
    },
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Job",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ["Applied", "Under Review", "Shortlisted", "Accepted", "Rejected"],
    default: "Applied",
  },
  statusHistory: [
    {
      status: {
        type: String,
        required: true,
      },
      changedAt: {
        type: Date,
        default: Date.now,
      },
      changedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
  ],
  // ---- AI Resume Screening Results ----
  aiScreening: {
    isScreened: {
      type: Boolean,
      default: false,
    },
    screenedAt: {
      type: Date,
    },
    totalScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    grade: {
      type: String,
      enum: ["Excellent", "Good", "Average", "Poor"],
    },
    recommendation: {
      type: String,
      enum: ["Strongly Recommend", "Recommend", "Consider", "Not Recommend"],
    },
    summary: String,
    extractedInfo: {
      skills: [String],
      totalExperienceMonths: Number,
      experienceType: String,
      highestDegree: String,
      cgpa: String,
      collegeName: String,
    },
    breakdown: {
      skills: { score: Number, maxScore: Number, comment: String },
      experience: { score: Number, maxScore: Number, comment: String },
      projects: { score: Number, maxScore: Number, comment: String },
      academics: { score: Number, maxScore: Number, comment: String },
      certifications: { score: Number, maxScore: Number, comment: String },
    },
    matchedSkills: [String],
    missingSkills: [String],
    strengths: [String],
    weaknesses: [String],
    screeningError: String,
  },
});

export const Application = mongoose.model("Application", applicationSchema);
