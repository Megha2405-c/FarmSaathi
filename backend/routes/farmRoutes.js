const express = require("express");
const mongoose = require("mongoose");

const Farm = require("../models/Farm");
const { generateFarmPlan } = require("../services/aiService");

const router = express.Router();


// =====================================
// 1. GENERATE AND SAVE FARMING PLAN
// POST /api/farms/generate
// =====================================

router.post("/generate", async (req, res) => {
  try {
    const {
      userId,
      location,
      cropName,
      landSize,
      soilType,
      irrigation,
      sowingDate
    } = req.body;

    if (
      !userId ||
      !location ||
      !cropName ||
      landSize === undefined ||
      !soilType ||
      !irrigation
    ) {
      return res.status(400).json({
        message: "Please provide all required farm details."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID. Please log in again."
      });
    }

    const numericLandSize = Number(landSize);

    if (!Number.isFinite(numericLandSize) || numericLandSize <= 0) {
      return res.status(400).json({
        message: "Please enter a valid land size."
      });
    }

    const farmDetails = {
      location: location.trim(),
      cropName: cropName.trim(),
      landSize: numericLandSize,
      soilType,
      irrigation,
      sowingDate: sowingDate || ""
    };

    const plan = await generateFarmPlan(farmDetails);

    const farm = await Farm.create({
      userId,
      ...farmDetails,
      plan,
      planGeneratedAt: new Date()
    });

    return res.status(201).json({
      success: true,
      message: "Farming plan generated and saved successfully.",
      farm,
      plan
    });

  } catch (error) {
    console.error("Farm Planner Error:", error);

    return res.status(500).json({
      message: "Unable to generate farming plan.",
      error: error.message
    });
  }
});


// =====================================
// 2. GET ALL PLANS FOR A USER
// GET /api/farms/my-plans?userId=USER_ID
// =====================================

router.get("/my-plans", async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Valid user ID is required."
      });
    }

    const farms = await Farm.find({ userId })
      .sort({ createdAt: -1 })
      .select("-plan");

    return res.status(200).json({
      success: true,
      count: farms.length,
      farms
    });

  } catch (error) {
    console.error("Get Farm Plans Error:", error);

    return res.status(500).json({
      message: "Unable to retrieve farming plans.",
      error: error.message
    });
  }
});


// =====================================
// 3. DASHBOARD STATISTICS
// GET /api/farms/dashboard-stats
// =====================================

router.get("/dashboard-stats", async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Valid user ID is required."
      });
    }

    const totalPlans = await Farm.countDocuments({ userId });

    const uniqueCrops = await Farm.distinct("cropName", { userId });

    return res.status(200).json({
      success: true,
      totalPlans,
      totalCrops: uniqueCrops.length
    });

  } catch (error) {
    console.error("Dashboard Statistics Error:", error);

    return res.status(500).json({
      message: "Unable to load dashboard statistics."
    });
  }
});


// =====================================
// 4. GET ONE SAVED FARMING PLAN
// GET /api/farms/:id?userId=USER_ID
// =====================================

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.query;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(userId || "")
    ) {
      return res.status(400).json({
        message: "Invalid farm ID or user ID."
      });
    }

    const farm = await Farm.findOne({
      _id: id,
      userId
    });

    if (!farm) {
      return res.status(404).json({
        message: "Farming plan not found."
      });
    }

    return res.status(200).json({
      success: true,
      farm
    });

  } catch (error) {
    console.error("Get Single Farm Plan Error:", error);

    return res.status(500).json({
      message: "Unable to open farming plan."
    });
  }
});


// =====================================
// 5. DELETE A SAVED FARMING PLAN
// DELETE /api/farms/:id
// =====================================

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(userId || "")
    ) {
      return res.status(400).json({
        message: "Invalid farm or user ID."
      });
    }

    const farm = await Farm.findOneAndDelete({
      _id: id,
      userId
    });

    if (!farm) {
      return res.status(404).json({
        message: "Farming plan not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farming plan deleted successfully."
    });

  } catch (error) {
    console.error("Delete Farm Error:", error);

    return res.status(500).json({
      message: "Unable to delete farming plan."
    });
  }
});


module.exports = router;