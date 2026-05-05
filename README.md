<div align="center">
  <h1>🚀 ApplyIO - AI-Powered Job Portal</h1>
  <p>A comprehensive, next-generation job portal built with the MERN stack, featuring AI-driven resume screening, real-time updates, and an intuitive admin dashboard.</p>
</div>

<br />

## 🌟 Overview

**ApplyIO** bridges the gap between job seekers and employers. Built on the **MERN (MongoDB, Express.js, React.js, Node.js)** stack, this application provides a seamless, robust, and feature-rich platform for the entire recruitment process. 

With its cutting-edge **AI-powered resume screening module**, ApplyIO automates candidate evaluation by analyzing resumes against job descriptions using Google Gemini AI. Employers get a streamlined hiring experience, while job seekers get an easy-to-use platform to find and apply for their dream jobs.

---

## 🔥 Key Features

- **🤖 AI-Powered Resume Screening**: Automatically extracts text from uploaded PDFs/images and evaluates resumes against specific job descriptions using Google Gemini AI. Candidates receive a match score and actionable feedback!
- **🔐 Role-Based Access Control**: Distinct experiences for **Employers (Admins)** and **Job Seekers (Users)**.
- **💼 Job Management**: Employers can seamlessly post, edit, and manage job listings. Job seekers can browse, search, and filter opportunities.
- **📄 Application Tracking**: Users can easily apply to jobs, upload resumes (securely stored on Cloudinary), and track their status. Employers can review applications, view resumes, and update applicant statuses.
- **📊 Admin Dashboard**: A comprehensive management dashboard featuring real-time data visualization and analytics using **Recharts**.
- **⚡ Real-Time Capabilities**: Integrated with **Socket.io** to provide dynamic, instantaneous updates across the platform.
- **🔒 Secure Authentication**: Robust security using JSON Web Tokens (JWT) stored in HTTP-only cookies and Bcrypt for password hashing.
- **📱 Responsive UI**: A modern, clean, and fully responsive user interface built with React, ensuring a flawless experience on desktops, tablets, and mobile devices.

---

## 🛠️ Technology Stack

### **Frontend**
- **Framework:** React.js (Vite)
- **Routing:** React Router DOM
- **State Management & Fetching:** Context API / React Hooks, Axios
- **Real-Time:** Socket.io-client
- **Data Visualization:** Recharts
- **Styling:** Custom CSS, React Icons

### **Backend**
- **Environment:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **AI Integration:** Google Generative AI (`@google/generative-ai`), `pdf-parse`
- **Real-Time:** Socket.io
- **File Uploads:** Multer, Cloudinary (`multer-storage-cloudinary`)
- **Authentication:** JWT, BcryptJS, Cookie Parser

---

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB Atlas account (or local MongoDB server)
- Cloudinary account (for image/resume storage)
- Google Gemini API Key (for AI screening)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/VivekShukla8/ApplyIO.git
   cd ApplyIO
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

### Environment Variables

You need to set up environment variables for both the frontend and backend.

**Backend (`backend/config/config.env` or `backend/.env`)**
Create a `.env` file in the `backend` directory:
```env
PORT=4000
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
FRONTEND_URL=http://localhost:5173
DB_URL=your_mongodb_connection_string
JWT_SECRET_KEY=your_jwt_secret
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
GEMINI_API_KEY=your_google_gemini_api_key
```

**Frontend (`frontend/.env`)**
Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:4000
```

### Running the Application

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the Frontend Development Server:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5173` to view the application.

---

## 🤝 Contributing

Contributions are welcome! If you have an idea to improve this project, feel free to fork the repository and submit a pull request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🌟 Support

If you like this project or find it helpful, please consider giving it a **Star ⭐** on GitHub!

## 📬 Contact

**Vivek Shukla** - [GitHub](https://github.com/VivekShukla8)

**Project Link:** [https://github.com/VivekShukla8/ApplyIO](https://github.com/VivekShukla8/ApplyIO)
