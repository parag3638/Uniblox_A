const express = require("express");
const { adminGenerateDiscountIfEligible } = require("../services/discountService");
const { getStats } = require("../services/orderService");

const router = express.Router();

// Admin endpoint to mint a one-time discount code when eligible.
router.post("/discount-code", (req, res, next) => {
  try {
    const result = adminGenerateDiscountIfEligible();
    res.json(result);
  } catch (e) {
    next(e);
  }
});

// Admin reporting endpoint for order/discount stats.
router.get("/stats", (req, res, next) => {
  try {
    res.json(getStats());
  } catch (e) {
    next(e);
  }
});

module.exports = router;
