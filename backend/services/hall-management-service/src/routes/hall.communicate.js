const express = require("express");
const router = express.Router();
const Hall = require("../models/hall.model");

router.get("/hallcodes", async (req, res) => {
  try {
    const halls = await Hall.find({}, { hallId: 1, _id: 0, hallName: 1 }).lean();

    const hallCodes = halls.map(hall => hall.hallName);

    return res.status(200).json({
      success: true,
      data: hallCodes,
      count: hallCodes.length
    });
  } catch (error) {
    console.error("Error fetching hall codes:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch hall codes",
      error: error.message
    });
  }
});

module.exports = router;

