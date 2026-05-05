/**
 * Admin Seed Script
 * =================
 * Run this ONCE during deployment setup to create the admin user.
 * 
 * Usage: node scripts/seedAdmin.js
 * 
 * This script:
 * 1. Connects to MongoDB using DB_URL from .env
 * 2. Checks if an admin user already exists
 * 3. If not, creates one using ADMIN_EMAIL and ADMIN_PASSWORD from .env
 * 4. The password is hashed automatically by the User model's pre-save hook
 * 
 * DO NOT run this script multiple times — it will skip if admin exists.
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../models/userSchema.js";

dotenv.config({ path: "./.env" });

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.DB_URL, {
      dbName: "Job_Portal",
    });
    console.log("✅ Connected to MongoDB");

    // Check if an admin already exists
    const existingAdmin = await User.findOne({ role: "Admin" });
    if (existingAdmin) {
      console.log(`⚠️  Admin already exists: ${existingAdmin.email}`);
      console.log("   Skipping seed. No changes made.");
      await mongoose.disconnect();
      process.exit(0);
    }

    // Validate env variables
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.error("❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
      await mongoose.disconnect();
      process.exit(1);
    }

    // Create admin user
    // Password hashing is handled by the userSchema pre-save hook
    const admin = await User.create({
      name: "Admin",
      email: ADMIN_EMAIL,
      phone: 1234567890,
      password: ADMIN_PASSWORD,
      role: "Admin",
    });

    console.log("✅ Admin user created successfully!");
    console.log(`   Email: ${admin.email}`);
    console.log(`   Role: ${admin.role}`);
    console.log("   You can now log in with these credentials.");

    await mongoose.disconnect();
    console.log("✅ Disconnected from MongoDB");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding admin:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedAdmin();
