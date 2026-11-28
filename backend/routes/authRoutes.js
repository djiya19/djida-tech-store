
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  googleLogin,
  googleCallback,
  getGoogleAuthSession,
  mobileGoogleLogin,
  mobileGoogleCallback,
  exchangeMobileGoogleCode
} = require("../controllers/authController");

// Traditional authentication
router.post("/register", registerUser);
router.post("/login", loginUser);

// Website Google authentication
router.get("/google", googleLogin);
router.get("/google/callback", googleCallback);
router.get("/google/session", getGoogleAuthSession);

// Mobile Google authentication
router.get("/google/mobile", mobileGoogleLogin);
router.get("/google/mobile/callback", mobileGoogleCallback);
router.post("/google/mobile/exchange", exchangeMobileGoogleCode);

module.exports = router;
