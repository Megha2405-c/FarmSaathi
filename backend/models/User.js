const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // PERSONAL INFORMATION
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    phone: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    language: {
      type: String,
      default: "English"
    },

    role: {
      type: String,
      default: "farmer"
    },

    // FARM INFORMATION
    farmName: {
      type: String,
      default: ""
    },

    village: {
      type: String,
      default: ""
    },

    district: {
      type: String,
      default: ""
    },

    state: {
      type: String,
      default: "Karnataka"
    },

    landArea: {
      type: Number,
      default: 0
    },

    landUnit: {
      type: String,
      default: "Acres"
    },

    soilType: {
      type: String,
      default: ""
    },

    irrigationType: {
      type: String,
      default: ""
    },

    mainCrops: {
      type: [String],
      default: []
    },

    farmingExperience: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);