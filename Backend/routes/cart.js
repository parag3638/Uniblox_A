const express = require("express");
const { getCart, addItem, removeItem } = require("../services/cartService");

const router = express.Router();

// Simple auth: require x-user-id header for cart actions.
function getUserId(req) {
  const userId = req.header("x-user-id");
  if (!userId) {
    const e = new Error("x-user-id header is required");
    e.status = 400;
    throw e;
  }
  return userId;
}

// Fetch the current cart for a user.
router.get("/", (req, res, next) => {
  try {
    const userId = getUserId(req);
    res.json(getCart(userId));
  } catch (e) {
    next(e);
  }
});

// Add or update an item in the cart.
router.post("/items", (req, res, next) => {
  try {
    const userId = getUserId(req);
    const cart = addItem(userId, req.body);
    res.status(200).json(cart);
  } catch (e) {
    next(e);
  }
});

// Remove a single item from the cart.
router.delete("/items/:productId", (req, res, next) => {
  try {
    const userId = getUserId(req);
    const cart = removeItem(userId, req.params.productId);
    res.status(200).json(cart);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
