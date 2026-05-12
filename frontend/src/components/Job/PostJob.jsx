import React, { useContext, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";
import { useNavigate, Navigate } from "react-router-dom";
import { Context } from "../../main";
import {
  FiBriefcase,
  FiMapPin,
  FiDollarSign,
  FiFileText,
  FiCode,
  FiGlobe,
  FiGrid,
  FiHome,
  FiSend,
} from "react-icons/fi";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";

const PostJob = () => {
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [salaryFrom, setSalaryFrom] = useState("");
  const [salaryTo, setSalaryTo] = useState("");
  const [fixedSalary, setFixedSalary] = useState("");
  const [salaryType, setSalaryType] = useState("default");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(false);

  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  const handleJobPost = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (salaryType === "Fixed Salary") {
      setSalaryFrom("");
      setSalaryTo("");
    } else if (salaryType === "Ranged Salary") {
      setFixedSalary("");
    } else {
      setSalaryFrom("");
      setSalaryTo("");
      setFixedSalary("");
    }
    await axiosInstance
      .post(
        "/job/post",
        fixedSalary.length >= 4
          ? {
              title,
              companyName,
              description,
              category,
              country,
              city,
              location,
              fixedSalary,
              skills,
            }
          : {
              title,
              companyName,
              description,
              category,
              country,
              city,
              location,
              salaryFrom,
              salaryTo,
              skills,
            }
      )
      .then((res) => {
        toast.success(res.data.message);
        navigateTo("/");
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to post job");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  if (!isAuthorized || (user && user.role !== "Employer")) {
    return <Navigate to="/login" />;
  }

  return (
    <section className="postjob-page">
      {/* Background Decorations */}
      <div className="postjob-bg-circle postjob-bg-circle-1"></div>
      <div className="postjob-bg-circle postjob-bg-circle-2"></div>

      <div className="postjob-container">
        {/* Header */}
        <div className="postjob-header">
          <div className="postjob-header-icon">
            <FiBriefcase />
          </div>
          <div>
            <h1 className="postjob-title">Post a New Job</h1>
            <p className="postjob-subtitle">
              Fill in the details below to create a new job listing
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="postjob-card">
          <form onSubmit={handleJobPost}>
            {/* Row 1: Title + Company */}
            <div className="postjob-row">
              <div className="postjob-field">
                <label>
                  <FiBriefcase /> Job Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                />
              </div>
              <div className="postjob-field">
                <label>
                  <HiOutlineBuildingOffice2 /> Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. ApplyIO Technologies"
                />
              </div>
            </div>

            {/* Row 2: Category */}
            <div className="postjob-field">
              <label>
                <FiGrid /> Select Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Choose a category</option>
                <option value="Graphics & Design">Graphics & Design</option>
                <option value="Mobile App Development">
                  Mobile App Development
                </option>
                <option value="Frontend Web Development">
                  Frontend Web Development
                </option>
                <option value="Business Development Executive">
                  Business Development Executive
                </option>
                <option value="Management">Product Manager</option>
                <option value="Account & Finance">Account & Finance</option>
                <option value="Artificial Intelligence">
                  Artificial Intelligence
                </option>
                <option value="Video Animation">Video Animation</option>
                <option value="Full Stack Development">
                  Full Stack Development
                </option>
                <option value="Software Testing">Software Testing</option>
                <option value="Software Development">
                  Software Development
                </option>
                <option value="Data Analyst">Data Analyst</option>
                <option value="Data Science">Data Science</option>
                <option value="ML Engineer">ML Engineer</option>
                <option value="Data Entry Operator">Data Entry Operator</option>
              </select>
            </div>

            {/* Row 3: Country + City */}
            <div className="postjob-row">
              <div className="postjob-field">
                <label>
                  <FiGlobe /> Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. India"
                />
              </div>
              <div className="postjob-field">
                <label>
                  <FiHome /> City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bangalore"
                />
              </div>
            </div>

            {/* Row 4: Location */}
            <div className="postjob-field">
              <label>
                <FiMapPin /> Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Koramangala, Bangalore"
              />
            </div>

            {/* Row 5: Salary */}
            <div className="postjob-field">
              <label>
                <FiDollarSign /> Select Salary Type
              </label>
              <select
                value={salaryType}
                onChange={(e) => setSalaryType(e.target.value)}
              >
                <option value="default">Choose salary type</option>
                <option value="Fixed Salary">Fixed Salary</option>
                <option value="Ranged Salary">Ranged Salary</option>
              </select>
            </div>

            {salaryType === "default" && (
              <p className="postjob-salary-hint">
                Please provide Salary Type *
              </p>
            )}

            {salaryType === "Fixed Salary" && (
              <div className="postjob-field">
                <label>
                  <FiDollarSign /> Fixed Salary
                </label>
                <input
                  type="number"
                  placeholder="Enter Fixed Salary"
                  value={fixedSalary}
                  onChange={(e) => setFixedSalary(e.target.value)}
                />
              </div>
            )}

            {salaryType === "Ranged Salary" && (
              <div className="postjob-row">
                <div className="postjob-field">
                  <label>
                    <FiDollarSign /> Salary From
                  </label>
                  <input
                    type="number"
                    placeholder="Minimum Salary"
                    value={salaryFrom}
                    onChange={(e) => setSalaryFrom(e.target.value)}
                  />
                </div>
                <div className="postjob-field">
                  <label>
                    <FiDollarSign /> Salary To
                  </label>
                  <input
                    type="number"
                    placeholder="Maximum Salary"
                    value={salaryTo}
                    onChange={(e) => setSalaryTo(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Row 6: Description */}
            <div className="postjob-field">
              <label>
                <FiFileText /> Job Description
              </label>
              <textarea
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the role, responsibilities, and requirements.."
              />
            </div>

            {/* Row 7: Skills */}
            <div className="postjob-field">
              <label>
                <FiCode /> Required Skills (comma separated, e.g. React, Node)
              </label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. React, Node.js, MongoDB, Tailwind CSS"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="postjob-submit-btn"
              disabled={loading}
            >
              <FiSend />
              {loading ? "Creating..." : "CREATE JOB"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default PostJob;
