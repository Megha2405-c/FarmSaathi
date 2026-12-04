const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// VERIFY LOGIN TOKEN
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.userId = decoded.id;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired login session."
    });
  }
};

// GET FARMER PROFILE
router.get("/", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Farmer profile not found."
      });
    }

    res.json({
      success: true,
      profile: user
    });

  } catch (error) {
    console.error("Get Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load farmer profile."
    });
  }
});

// UPDATE FARMER PROFILE
router.put("/", verifyToken, async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "location",
      "language",
      "farmName",
      "village",
      "district",
      "state",
      "landArea",
      "landUnit",
      "soilType",
      "irrigationType",
      "mainCrops",
      "farmingExperience"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.name !== undefined && !String(updates.name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Farmer name cannot be empty."
      });
    }

    if (updates.landArea !== undefined) {
      const area = Number(updates.landArea);

      if (!Number.isFinite(area) || area < 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid land area."
        });
      }

      updates.landArea = area;
    }

    if (updates.farmingExperience !== undefined) {
      const experience = Number(updates.farmingExperience);

      if (!Number.isInteger(experience) || experience < 0) {
        return res.status(400).json({
          success: false,
          message: "Enter valid farming experience."
        });
      }

      updates.farmingExperience = experience;
    }

    if (updates.mainCrops !== undefined &&
        !Array.isArray(updates.mainCrops)) {
      return res.status(400).json({
        success: false,
        message: "Main crops must be a list."
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Farmer profile not found."
      });
    }

    res.json({
      success: true,
      message: "Farm profile updated successfully!",
      profile: user
    });

  } catch (error) {
    console.error("Update Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update farmer profile."
    });
  }
});

module.exports = router;
