const express = require("express");
const router = express.Router();

const StoreSettings = require("../models/StoreSettings");
const {
  protect,
  requireAdmin
} = require("../middleware/authMiddleware");

const DEFAULT_KEY = "main";

const ALLOWED_FIELDS = [
  "email",
  "phone",
  "whatsapp",
  "address",
  "instagram",
  "facebook",
  "openingHours"
];

// Public: retrieve store contact information
router.get("/", async (req, res) => {
  try {
    const settings = await StoreSettings.findOneAndUpdate(
      { key: DEFAULT_KEY },
      { $setOnInsert: { key: DEFAULT_KEY } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      settings
    });
  } catch (error) {
    console.error("Get store settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve store settings."
    });
  }
});

// Admin only: update store contact information
router.put("/", protect, requireAdmin, async (req, res) => {
  try {
    const updates = {};

    for (const field of ALLOWED_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `Invalid value for ${field}.`
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid settings were provided."
      });
    }

    if (updates.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    const settings = await StoreSettings.findOneAndUpdate(
      { key: DEFAULT_KEY },
      {
        $set: updates,
        $setOnInsert: { key: DEFAULT_KEY }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Store settings updated successfully.",
      settings
    });
  } catch (error) {
    console.error("Update store settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update store settings."
    });
  }
});

module.exports = router;
