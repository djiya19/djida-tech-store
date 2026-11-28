
const { OAuth2Client } = require("google-auth-library");

const googleMobileOAuthClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_MOBILE_CALLBACK_URL
);

module.exports = googleMobileOAuthClient;
