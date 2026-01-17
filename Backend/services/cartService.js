const store = require("../store");

// Ensure a user cart exists and return it.
function getCart(userId) {
  if (!store.cartsByUserId.has(userId)) {
    store.cartsByUserId.set(userId, { userId, items: [] });
  }
  return store.cartsByUserId.get(userId);
}

// Add a new item or merge with an existing product line.
function addItem(userId, item) {
  const { productId, name, unitPrice, quantity } = item;

  if (!productId || typeof productId !== "string") {
    const e = new Error("productId is required");
    e.status = 400;
    throw e;
  }
  if (typeof unitPrice !== "number" || unitPrice <= 0) {
    const e = new Error("unitPrice must be a positive number");
    e.status = 400;
    throw e;
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    const e = new Error("quantity must be a positive integer");
    e.status = 400;
    throw e;
  }

  const cart = getCart(userId);
  const existing = cart.items.find((x) => x.productId === productId);

  if (existing) {
    existing.quantity += quantity;
    existing.unitPrice = unitPrice;
    if (name) existing.name = name;
  } else {
    cart.items.push({ productId, name: name || null, unitPrice, quantity });
  }

  return cart;
}

// Reset the user's cart after checkout.
function clearCart(userId) {
  store.cartsByUserId.set(userId, { userId, items: [] });
}

// Remove a product line from the cart.
function removeItem(userId, productId) {
  if (!productId || typeof productId !== "string") {
    const e = new Error("productId is required");
    e.status = 400;
    throw e;
  }

  const cart = getCart(userId);
  cart.items = cart.items.filter((x) => x.productId !== productId);
  return cart;
}

module.exports = { getCart, addItem, removeItem, clearCart };
