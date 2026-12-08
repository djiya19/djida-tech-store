
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Check whether the user is authenticated
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify the JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get the latest user information from the database
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found."
      });
    }

    req.user = {
      id: user._id,
      role: user.role
    };

    next();

  } catch (error) {
    if (error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token."
      });
    }

    console.error("Authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Authentication failed."
    });
  }
};

// Check whether the authenticated user is an administrator
const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Administrator privileges required."
    });
  }

  next();
};

module.exports = {
  protect,
  requireAdmin
};
