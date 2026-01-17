const store = require("../store");

// Append order and update the global order count.
function recordOrder(order) {
  store.orders.push(order);
  store.orderCount += 1;
  return store.orderCount;
}

// Aggregate basic purchase and discount metrics.
function getStats() {
  let itemsPurchasedCount = 0;
  let totalPurchaseAmount = 0;   // total paid after discounts
  let totalDiscountAmount = 0;

  for (const o of store.orders) {
    itemsPurchasedCount += o.items.reduce((sum, it) => sum + it.quantity, 0);
    totalPurchaseAmount += o.total;
    totalDiscountAmount += o.discountAmount;
  }

  return {
    orderCount: store.orderCount,
    itemsPurchasedCount,
    totalPurchaseAmount: Math.round(totalPurchaseAmount * 100) / 100,
    totalDiscountAmount: Math.round(totalDiscountAmount * 100) / 100,
    discountCodes: store.discountHistory
  };
}

module.exports = { recordOrder, getStats };
