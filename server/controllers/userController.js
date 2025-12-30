import User from "../models/User.js";
import Job from "../models/job.js";
import JobApplication from "../models/JobApplication.js";
import { v2 as cloudinary } from "cloudinary";
import { clerkClient } from "@clerk/clerk-sdk-node";
import fs from "fs";


// =============================
// GET USER DATA
// =============================
export const getUserData = async (req, res) => {
 
  const { userId } = req.auth();   // ✅ FIXED

  try {
    let user = await User.findById(userId);
    if (!user) {
      // Fetch user data from Clerk and create in DB
      const clerkUser = await clerkClient.users.getUser(userId);
      user = await User.findByIdAndUpdate(
        userId,
        {
          _id: userId,
          email: clerkUser.emailAddresses?.[0]?.emailAddress,
          name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim(),
          image: clerkUser.imageUrl,
        },
        { upsert: true, new: true }
      );
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// =============================
// APPLY FOR JOB
// =============================
export const applyForJob = async (req, res) => {
   console.log("CHECK Mongoose Users:");
  console.log(await User.find());
  const { jobId } = req.body;
  const { userId } = req.auth();   // ✅ FIXED

  try {
    const isAlreadyApplied = await JobApplication.findOne({ userId, jobId });
    if (isAlreadyApplied) {
      return res.json({
        success: false,
        message: "User has already applied for this job",
      });
    }

    const jobData = await Job.findById(jobId);
    if (!jobData) {
      return res.json({ success: false, message: "Job not found" });
    }

    await JobApplication.create({
      companyId: jobData.companyId,
      userId,
      jobId,
      date: Date.now(),
    });

    res.json({ success: true, message: "Job application successful" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// =============================
// GET USER JOB APPLICATIONS
// =============================
export const getUserJobApplications = async (req, res) => {
  try {
    const { userId } = req.auth();   // ✅ FIXED

    const applications = await JobApplication.find({ userId })
      .populate("companyId", "name email image")
      .populate("jobId", "title description location category level salary");

    res.json({ success: true, applications });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// =============================
// UPDATE USER RESUME
// =============================
export const updateUserResume = async (req, res) => {
  try {
    const { userId } = req.auth();
    const resumeFile = req.file;

    let userData = await User.findById(userId);

    if (!userData) {
      try {
        // Fetch user data from Clerk and create in DB
        const clerkUser = await clerkClient.users.getUser(userId);
        userData = await User.findByIdAndUpdate(
          userId,
          {
            _id: userId,
            email: clerkUser.emailAddresses?.[0]?.emailAddress || '',
            name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || 'User',
            image: clerkUser.imageUrl || '',
          },
          { upsert: true, new: true }
        );
      } catch (clerkError) {
        console.error("Clerk error:", clerkError.message);
        return res.status(500).json({ success: false, message: "Failed to verify user" });
      }
    }

    if (resumeFile) {
      try {
        console.log("📤 Uploading to Cloudinary:", resumeFile.path);

        const resumeUpload = await cloudinary.uploader.upload(resumeFile.path, {
          resource_type: "raw",     // 🔥 required for PDFs
          folder: "resumes",
        });

        console.log("✅ CLOUDINARY RESULT:", resumeUpload);

        userData.resume = resumeUpload.secure_url;

        // OPTIONAL: delete local file
        if (fs.existsSync(resumeFile.path)) {
          fs.unlinkSync(resumeFile.path);
        }

      } catch (err) {
        console.error("❌ CLOUDINARY ERROR:", err);
        return res.status(500).json({
          success: false,
          message: "Cloudinary upload failed",
          error: err.message,
        });
      }
    }

    await userData.save();
    res.json({ success: true, message: "Resume updated successfully" });

  } catch (error) {
    console.error("❌ SERVER ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};