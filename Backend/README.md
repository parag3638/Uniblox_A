# Uniblox Backend

Simple in-memory ecommerce API with cart, checkout, and admin discount tools.

## Setup
- Node.js 18+
- `npm install`

Run:
```
npm start
```

## Tests
```
npm test
```

## API
All requests use the `x-user-id` header.

### Cart
- `GET /cart`  
- `POST /cart/items`  
Body:
```
{ "productId": "p1", "name": "Hat", "unitPrice": 25, "quantity": 2 }
```
- `DELETE /cart/items/:productId`

### Checkout
- `POST /checkout`  
Body (optional discount):
```
{ "discountCode": "SAVE10-XXXXXX" }
```

### Admin
- `POST /admin/discount-code`  
Generates a discount code if `orderCount` hits every `NTH_ORDER` and no unused code exists.
- `GET /admin/stats`  
Returns order count, items purchased, totals, and discount history.

## Curl examples
```
curl -X POST "http://localhost:9000/cart/items" \
  -H "Content-Type: application/json" \
  -H "x-user-id: user-1" \
  -d '{"productId":"p1","name":"Hat","unitPrice":25,"quantity":2}'
```

```
curl -X POST "http://localhost:9000/checkout" \
  -H "Content-Type: application/json" \
  -H "x-user-id: user-1" \
  -d '{"discountCode":"SAVE10-XXXXXX"}'
```

```
curl -X POST "http://localhost:9000/admin/discount-code"
```

```
curl "http://localhost:9000/admin/stats"
```

## Notes
- Data is stored in memory only; restart clears carts/orders.
- Discount codes are single-use and validated at checkout.

## Backend Approach (Incremental)
I couldn't do incremental commits, so here's the step-by-step build order:

1. Basic Express setup in `index.js` with CORS and JSON middleware.
2. Central in-memory store for carts, orders, order count, and discount state.
3. Cart service: add items and fetch cart per user.
4. Order + discount rules: subtotal calc, Nth-order discount, single active code, one-time use.
5. Checkout flow: validate cart, apply discount, create order, clear cart, generate discount when eligible.
6. Admin APIs: explicit discount generation (when eligible) + stats aggregation.
7. Tests: checkout correctness, discount lifecycle, and prevention of reuse.