
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const ADMIN_EMAIL = "ad.acheuk@ensta.edu.dz";

const setAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB.");

    const user = await User.findOne({
      email: ADMIN_EMAIL
    });

    if (!user) {
      console.log("Account not found. Please register first.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Administrator privileges assigned successfully.");
    console.log("Email:", user.email);
    console.log("Role:", user.role);

  } catch (error) {
    console.error("Admin setup failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

setAdmin();

