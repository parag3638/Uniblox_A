module.exports = {
  cartsByUserId: new Map(),        // userId -> { items: [...] }
  orders: [],                      // list of orders
  orderCount: 0,                   // global successful orders count
  activeDiscount: null,            // { code, isUsed, createdAt, eligibleAtOrderCount }
  discountHistory: []              // records for reporting
};
