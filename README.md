# Uniblox

Full-stack ecommerce exercise with a Node.js backend and a Next.js UI.

## Project layout
- `Backend/`: In-memory API for cart, checkout, and admin discount tools.
- `UI/`: Next.js UI for user checkout and admin stats.

## Requirements
- Node.js 18+
- npm

## Quick start
1) Start the backend
```bash
cd Backend
npm install
npm start
```
Backend runs at `http://localhost:9000`.

2) Start the UI (new terminal)
```bash
cd UI
npm install
npm run dev
```
Open `http://localhost:3000`.

## Credentials
- Admin: `admin` / `admin`
- Users: `user1` / `user1`, `user2` / `user2`, `user3` / `user3`

## Notes
- Data is stored in memory only; restarting the backend clears carts and orders.
- See `Backend/README.md` and `UI/README.md` for API details and UI notes.
