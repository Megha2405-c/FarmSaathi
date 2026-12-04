const mongoose = require("mongoose");

const farmSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    location: {
      type: String,
      required: true
    },

    cropName: {
      type: String,
      required: true
    },

    landSize: {
      type: Number,
      required: true
    },

    soilType: {
      type: String,
      required: true
    },

    irrigation: {
      type: String,
      required: true
    },

    sowingDate: {
      type: String,
      default: ""
    },

    plan: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },

    planGeneratedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Farm", farmSchema);