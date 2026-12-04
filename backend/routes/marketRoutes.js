const express = require("express");
const axios = require("axios");

const router = express.Router();

const API_URL = "https://api.dharun.dev/v1/mandi";

// GET /api/market-prices
router.get("/", async (req, res) => {
  try {
    const {
      crop,
      state = "Karnataka",
      district,
      market,
      limit = 100
    } = req.query;

    const params = {
      state,
      limit: Math.min(Math.max(Number(limit) || 100, 1), 1000)
    };

    if (crop) params.commodity = crop;
    if (district) params.district = district;
    if (market) params.market = market;

    const response = await axios.get(API_URL, {
      params,
      timeout: 15000
    });

    res.status(200).json({
      success: true,
      source: "AGMARKNET via India mandi data API",
      data: response.data.data || [],
      count: (response.data.data || []).length
    });

  } catch (error) {
    console.error(
      "Market Price API Error:",
      error.response?.data || error.message
    );

    res.status(502).json({
      success: false,
      message: "Unable to fetch market prices. Please try again later."
    });
  }
});

module.exports = router;