const express = require("express");
const { getCart, clearCart } = require("../services/cartService");
const { calcSubtotal, round2 } = require("../utils/handleMoney");
const { DISCOUNT_RATE, isDiscountValid, markDiscountUsed } = require("../services/discountService");
const { recordOrder } = require("../services/orderService");
const crypto = require("crypto");

const router = express.Router();

// Simple auth: require x-user-id header for checkout.
function getUserId(req) {
  const userId = req.header("x-user-id");
  if (!userId) {
    const e = new Error("x-user-id header is required");
    e.status = 400;
    throw e;
  }
  return userId;
}

// Finalize the cart, apply discounts, and create an order.
router.post("/checkout", (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { discountCode = null } = req.body || {};

    const cart = getCart(userId);
    if (!cart.items.length) {
      const e = new Error("Cart is empty");
      e.status = 400;
      throw e;
    }

    const subtotal = calcSubtotal(cart.items);

    let discountAmount = 0;
    let appliedDiscountCode = null;

    if (discountCode) {
      const v = isDiscountValid(discountCode);
      if (!v.valid) {
        const e = new Error(`Discount invalid: ${v.reason}`);
        e.status = 400;
        throw e;
      }
      discountAmount = round2(subtotal * DISCOUNT_RATE);
      appliedDiscountCode = discountCode;
    }

    const total = round2(subtotal - discountAmount);

    const order = {
      orderId: `ord_${crypto.randomBytes(5).toString("hex")}`,
      userId,
      items: cart.items.map((x) => ({ ...x })), // snapshot
      subtotal,
      discountAmount,
      total,
      discountCodeUsed: appliedDiscountCode,
      createdAt: new Date().toISOString()
    };

    // Save order, increment global count
    recordOrder(order);

    // If discount was applied, mark it used (one-time code)
    if (appliedDiscountCode) {
      markDiscountUsed(order.orderId);
    }

    // Clear cart after successful checkout
    clearCart(userId);

    res.status(201).json({
      order
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
