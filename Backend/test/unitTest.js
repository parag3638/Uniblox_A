process.env.NTH_ORDER = "3";
process.env.DISCOUNT_RATE = "0.1";

const request = require("supertest");
const express = require("express");
const store = require("../store");
const cartRoutes = require("../routes/cart");
const checkoutRoutes = require("../routes/checkout");
const adminRoutes = require("../routes/admin");

function buildApp() {
  const app = express();
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json({ limit: "5mb" }));
  app.use("/cart", cartRoutes);
  app.use("/", checkoutRoutes);
  app.use("/admin", adminRoutes);
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ error: err.message });
  });
  return app;
}

describe("Checkout + discount behavior", () => {
  let app;

  beforeEach(() => {
    app = buildApp();

    // Reset in-memory store between tests
    store.cartsByUserId = new Map();
    store.orders = [];
    store.orderCount = 0;
    store.activeDiscount = null;
    store.discountHistory = [];
  });

  test("creates order without discount", async () => {
    await request(app)
      .post("/cart/items")
      .set("x-user-id", "u1")
      .send({ productId: "p1", unitPrice: 100, quantity: 2 });

    const res = await request(app)
      .post("/checkout")
      .set("x-user-id", "u1")
      .send({});

    expect(res.status).toBe(201);
    expect(res.body.order.subtotal).toBe(200);
    expect(res.body.order.discountAmount).toBe(0);
    expect(res.body.order.total).toBe(200);
  });

  test("generates discount via admin on every 3rd order and code is one-time", async () => {
    // 1st order
    await request(app).post("/cart/items").set("x-user-id", "u1").send({ productId: "p1", unitPrice: 100, quantity: 1 });
    await request(app).post("/checkout").set("x-user-id", "u1").send({});

    // 2nd order
    await request(app).post("/cart/items").set("x-user-id", "u2").send({ productId: "p1", unitPrice: 100, quantity: 1 });
    await request(app).post("/checkout").set("x-user-id", "u2").send({});

    // 3rd order hits eligibility
    await request(app).post("/cart/items").set("x-user-id", "u3").send({ productId: "p1", unitPrice: 100, quantity: 1 });
    await request(app).post("/checkout").set("x-user-id", "u3").send({});

    const adminRes = await request(app).post("/admin/discount-code").send({});
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.generated).toBe(true);
    expect(adminRes.body.discount).toBeTruthy();

    const code = adminRes.body.discount.code;

    // Use discount once
    await request(app).post("/cart/items").set("x-user-id", "u4").send({ productId: "p1", unitPrice: 200, quantity: 1 });
    const discounted = await request(app).post("/checkout").set("x-user-id", "u4").send({ discountCode: code });

    expect(discounted.status).toBe(201);
    expect(discounted.body.order.discountAmount).toBe(20);
    expect(discounted.body.order.total).toBe(180);

    // Try reuse discount, should fail
    await request(app).post("/cart/items").set("x-user-id", "u5").send({ productId: "p1", unitPrice: 200, quantity: 1 });
    const reuse = await request(app).post("/checkout").set("x-user-id", "u5").send({ discountCode: code });

    expect(reuse.status).toBe(400);
    expect(reuse.body.error).toMatch(/already used/i);
  });

  test("get cart returns items for user", async () => {
    await request(app)
      .post("/cart/items")
      .set("x-user-id", "u1")
      .send({ productId: "p1", unitPrice: 50, quantity: 3 });

    const res = await request(app)
      .get("/cart")
      .set("x-user-id", "u1");

    expect(res.status).toBe(200);
    expect(res.body.userId).toBe("u1");
    expect(res.body.items.length).toBe(1);
    expect(res.body.items[0].productId).toBe("p1");
    expect(res.body.items[0].quantity).toBe(3);
  });

  test("delete cart item removes it", async () => {
    await request(app)
      .post("/cart/items")
      .set("x-user-id", "u1")
      .send({ productId: "p1", unitPrice: 30, quantity: 1 });

    await request(app)
      .delete("/cart/items/p1")
      .set("x-user-id", "u1");

    const res = await request(app)
      .get("/cart")
      .set("x-user-id", "u1");

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(0);
  });

  test("admin stats returns totals", async () => {
    await request(app)
      .post("/cart/items")
      .set("x-user-id", "u1")
      .send({ productId: "p1", unitPrice: 40, quantity: 2 });
    await request(app)
      .post("/checkout")
      .set("x-user-id", "u1")
      .send({});

    const res = await request(app).get("/admin/stats");

    expect(res.status).toBe(200);
    expect(res.body.orderCount).toBe(1);
    expect(res.body.itemsPurchasedCount).toBe(2);
    expect(res.body.totalPurchaseAmount).toBe(80);
  });

  test("missing user header returns 400", async () => {
    const res = await request(app).get("/cart");
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/x-user-id/i);
  });

  test("empty cart checkout returns 400", async () => {
    const res = await request(app)
      .post("/checkout")
      .set("x-user-id", "u1")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/cart is empty/i);
  });

  test("invalid discount code returns 400", async () => {
    await request(app)
      .post("/cart/items")
      .set("x-user-id", "u1")
      .send({ productId: "p1", unitPrice: 100, quantity: 1 });

    const res = await request(app)
      .post("/checkout")
      .set("x-user-id", "u1")
      .send({ discountCode: "BAD-CODE" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/discount invalid/i);
  });
});
