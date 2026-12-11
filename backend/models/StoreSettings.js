const mongoose = require("mongoose");

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
      immutable: true
    },

    email: {
      type: String,
      default: "ad.acheuk@ensta.edu.dz",
      trim: true,
      maxlength: 150
    },

    phone: {
      type: String,
      default: "+213784124411",
      trim: true,
      maxlength: 30
    },

    whatsapp: {
      type: String,
      default: "+213784124411",
      trim: true,
      maxlength: 30
    },

    address: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300
    },

    instagram: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300
    },

    facebook: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300
    },

    openingHours: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "StoreSettings",
  storeSettingsSchema
);
