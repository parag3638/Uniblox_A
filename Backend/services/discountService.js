const crypto = require("crypto");
const store = require("../store");
const NTH_ORDER = process.env.NTH_ORDER ? parseInt(process.env.NTH_ORDER, 10) : 10;
const DISCOUNT_RATE = process.env.DISCOUNT_RATE ? parseFloat(process.env.DISCOUNT_RATE) : 0.1;

// Check an inbound code against the current active discount record.
function isDiscountValid(code) {
  if (!code) return { valid: false, reason: "No code provided" };
  if (!store.activeDiscount) return { valid: false, reason: "No active discount available" };
  if (store.activeDiscount.isUsed) return { valid: false, reason: "Discount already used" };
  if (store.activeDiscount.code !== code) return { valid: false, reason: "Invalid code" };
  return { valid: true };
}

// Admin API: Generate a code ONLY if nth-order condition met and no active unused code exists.
function adminGenerateDiscountIfEligible() {
  const eligible = store.orderCount > 0 && store.orderCount % NTH_ORDER === 0;

  if (store.activeDiscount && !store.activeDiscount.isUsed) {
    return { generated: false, reason: "Active discount already exists", activeDiscount: store.activeDiscount };
  }

  if (!eligible) {
    return { generated: false, reason: `Not eligible until every ${NTH_ORDER}th order` };
  }

  const code = `SAVE10-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const record = {
    code,
    isUsed: false,
    createdAt: new Date().toISOString(),
    eligibleAtOrderCount: store.orderCount
  };

  store.activeDiscount = record;
  store.discountHistory.push({ ...record, usedAt: null, usedByOrderId: null });

  return { generated: true, discount: record };
}

// Mark the active discount as used and update history.
function markDiscountUsed(orderId) {
  if (!store.activeDiscount) return;

  store.activeDiscount.isUsed = true;

  // Update history
  const h = store.discountHistory.find((x) => x.code === store.activeDiscount.code && x.usedAt === null);
  if (h) {
    h.usedAt = new Date().toISOString();
    h.usedByOrderId = orderId;
    h.isUsed = true;
  }
}

module.exports = {
  DISCOUNT_RATE,
  isDiscountValid,
  adminGenerateDiscountIfEligible,
  markDiscountUsed
};
