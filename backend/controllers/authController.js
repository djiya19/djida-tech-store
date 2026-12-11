
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const googleOAuthClient = require("../config/googleOAuth");
const googleMobileOAuthClient = require("../config/googleMobileOAuth");
const OAuthCode = require("../models/OAuthCode");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// ==========================================
// 1. REGISTER WITH EMAIL AND PASSWORD
// ==========================================

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password"
      });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};


// ==========================================
// 2. LOGIN WITH EMAIL AND PASSWORD
// ==========================================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};


// ==========================================
// 3. START GOOGLE OAUTH AUTHENTICATION
// ==========================================

const googleLogin = async (req, res) => {
  try {
    const { codeVerifier, codeChallenge } =
      await googleOAuthClient.generateCodeVerifierAsync();

    const state = crypto.randomBytes(32).toString("hex");

    req.session.oauthState = state;
    req.session.codeVerifier = codeVerifier;

    const authorizationUrl = googleOAuthClient.generateAuthUrl({
      access_type: "online",
      scope: ["openid", "email", "profile"],
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256"
    });

    return res.redirect(authorizationUrl);

  } catch (error) {
    console.error("Google login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not start Google authentication"
    });
  }
};


// ==========================================
// 4. HANDLE GOOGLE OAUTH CALLBACK
// ==========================================

const googleCallback = async (req, res) => {
  const frontendURL =
    process.env.NODE_ENV === "production"
      ? "https://djiya19.github.io/djida-tech-store/"
      : "http://localhost:5173/djida-tech-store/";

  try {
    const { code, state, error: oauthError } = req.query;

    if (oauthError) {
      return res.redirect(`${frontendURL}?auth=error`);
    }

    // Validate state to prevent CSRF attacks
    if (
      !code ||
      !state ||
      !req.session ||
      state !== req.session.oauthState
    ) {
      return res.redirect(`${frontendURL}?auth=error`);
    }

    const codeVerifier = req.session.codeVerifier;

    if (!codeVerifier) {
      return res.redirect(`${frontendURL}?auth=error`);
    }

    // Remove temporary OAuth values
    delete req.session.oauthState;
    delete req.session.codeVerifier;

    // Exchange authorization code for Google tokens
    const { tokens } = await googleOAuthClient.getToken({
      code,
      codeVerifier
    });

    if (!tokens.id_token) {
      return res.redirect(`${frontendURL}?auth=error`);
    }

    // Verify Google's ID token
    const ticket = await googleOAuthClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return res.redirect(`${frontendURL}?auth=error`);
    }

    const googleId = payload.sub;

    let user = await User.findOne({ googleId });

    if (!user) {
      const normalizedEmail = payload.email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail
      });

      // Do not automatically link an existing password account.
      if (existingUser) {
        return res.redirect(`${frontendURL}?auth=error`);
      }

      user = await User.create({
        name: payload.name || "Google User",
        email: normalizedEmail,
        googleId
      });
    }

    // Generate application JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Store authentication result temporarily in session
    req.session.googleAuth = {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    };

    // Save session before redirecting
    req.session.save((error) => {
      if (error) {
        console.error("Session save error:", error.message);
        return res.redirect(`${frontendURL}?auth=error`);
      }

      return res.redirect(`${frontendURL}?auth=success`);
    });

  } catch (error) {
    console.error("Google callback error:", error.message);

    return res.redirect(`${frontendURL}?auth=error`);
  }
};


// ==========================================
// 5. RETRIEVE GOOGLE AUTHENTICATION SESSION
// ==========================================

const getGoogleAuthSession = (req, res) => {
  if (!req.session || !req.session.googleAuth) {
    return res.status(401).json({
      success: false,
      message: "No Google authentication session found."
    });
  }

  const authData = req.session.googleAuth;

  // Consume temporary authentication data
  delete req.session.googleAuth;

  req.session.save((error) => {
    if (error) {
      console.error("Session save error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Could not complete authentication."
      });
    }

    return res.status(200).json({
      success: true,
      token: authData.token,
      user: authData.user
    });
  });
};


// ==========================================
// 6. MOBILE GOOGLE AUTHENTICATION
// ==========================================

const mobileGoogleLogin = async (req, res) => {
  try {
    const { codeVerifier, codeChallenge } =
      await googleMobileOAuthClient.generateCodeVerifierAsync();

    const state = crypto.randomBytes(32).toString("hex");

    req.session.mobileOAuthState = state;
    req.session.mobileCodeVerifier = codeVerifier;

    const authorizationUrl = googleMobileOAuthClient.generateAuthUrl({
      access_type: "online",
      scope: ["openid", "email", "profile"],
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256"
    });

    return res.redirect(authorizationUrl);

  } catch (error) {
    console.error("Mobile Google login error:", error.message);

    return res.redirect("djidatechstore://auth?error=login_failed");
  }
};


// ==========================================
// 7. MOBILE GOOGLE CALLBACK
// ==========================================

const mobileGoogleCallback = async (req, res) => {
  try {
    const { code, state, error: oauthError } = req.query;

    // Temporary diagnostics: never log authorization codes or secrets.
    console.log("MOBILE_GOOGLE_CALLBACK_DIAGNOSTICS:", {
      hasCode: Boolean(code),
      hasState: Boolean(state),
      hasSession: Boolean(req.session),
      stateMatches: Boolean(
        state && req.session && state === req.session.mobileOAuthState
      ),
      hasCodeVerifier: Boolean(req.session?.mobileCodeVerifier),
      hasOAuthError: Boolean(oauthError)
    });

    if (oauthError) {
      return res.redirect("djidatechstore://auth?error=google_denied");
    }

    if (
      !code ||
      !state ||
      !req.session ||
      state !== req.session.mobileOAuthState
    ) {
      return res.redirect("djidatechstore://auth?error=invalid_state");
    }

    const codeVerifier = req.session.mobileCodeVerifier;

    if (!codeVerifier) {
      return res.redirect("djidatechstore://auth?error=missing_verifier");
    }

    // Remove temporary OAuth values
    delete req.session.mobileOAuthState;
    delete req.session.mobileCodeVerifier;

    // Exchange authorization code for Google tokens
    const { tokens } = await googleMobileOAuthClient.getToken({
      code,
      codeVerifier
    });

    if (!tokens.id_token) {
      return res.redirect("djidatechstore://auth?error=missing_token");
    }

    // Verify Google's ID token
    const ticket = await googleMobileOAuthClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return res.redirect("djidatechstore://auth?error=invalid_account");
    }

    const googleId = payload.sub;

    let user = await User.findOne({ googleId });

    if (!user) {
      const normalizedEmail = payload.email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail
      });

      // Do not automatically link an existing password account.
      if (existingUser) {
        return res.redirect("djidatechstore://auth?error=account_exists");
      }

      user = await User.create({
        name: payload.name || "Google User",
        email: normalizedEmail,
        googleId
      });
    }

    // Generate a random, one-time authorization code.
    const temporaryCode = crypto.randomBytes(32).toString("hex");

    // Store only its SHA-256 hash in MongoDB.
    const codeHash = crypto
      .createHash("sha256")
      .update(temporaryCode)
      .digest("hex");

    await OAuthCode.create({
      codeHash,
      userId: user._id,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000)
    });

    return res.redirect(
      `djidatechstore://auth?code=${temporaryCode}`
    );

  } catch (error) {
    console.error("Mobile Google callback error:", error.message);

    return res.redirect("djidatechstore://auth?error=authentication_failed");
  }
};


// ==========================================
// 8. EXCHANGE MOBILE AUTHORIZATION CODE
// ==========================================

const exchangeMobileGoogleCode = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || typeof code !== "string") {
      return res.status(400).json({
        success: false,
        message: "Authorization code is required."
      });
    }

    const codeHash = crypto
      .createHash("sha256")
      .update(code)
      .digest("hex");

    // Atomically consume the code so it cannot be reused.
    const authorization = await OAuthCode.findOneAndDelete({
      codeHash,
      expiresAt: { $gt: new Date() }
    });

    if (!authorization) {
      return res.status(401).json({
        success: false,
        message: "Authorization code is invalid or expired."
      });
    }

    const user = await User.findById(authorization.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found."
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });

  } catch (error) {
    console.error("Mobile Google code exchange error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not complete Google authentication."
    });
  }
};

// Get the currently authenticated user's latest information
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user"
      }
    });

  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user information."
    });
  }
};
// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  registerUser,
  loginUser,
  googleLogin,
  googleCallback,
  getGoogleAuthSession,
  mobileGoogleLogin,
  mobileGoogleCallback,
  exchangeMobileGoogleCode,
  getCurrentUser
};
