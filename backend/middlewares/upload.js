import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";

// Ensure cloudinary is configured (app.js should have configured it by this point)
// If you want to be extra safe, you can configure it here if it's not globally configured.
// But it is typically done in server.js/app.js

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "resumes",
    resource_type: "raw", // We need raw for PDF files to remain as PDFs
    allowed_formats: ["pdf"],
    access_mode: "public",
  },
});

export const upload = multer({ storage: storage });
