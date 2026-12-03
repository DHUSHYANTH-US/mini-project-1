# GIFTORA 💝

A colourful, responsive gift-planning website for thoughtful moments. The standard experience has **five screens**: Login / registration, Dashboard, Gift Ideas, Occasions and Profile. The admin account has an additional, protected Admin page as requested.

## Run in VS Code

1. Install **Node.js 22.13 or newer** from https://nodejs.org/ (Node 22 LTS or newer). Check the version with `node --version`.
2. Extract the ZIP, open the `giftora` folder in VS Code, and open **Terminal → New Terminal**.
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open **http://localhost:5173** in your browser. Keep the terminal running. To stop the app, press `Ctrl + C`.
5. Log in as admin with **admin@gmail.com** / **admin1**, or select **Create an account** to register a normal user. Passwords must have at least 6 characters.

The server automatically creates `data/giftora.sqlite` the first time it runs. Accounts, gifts, occasions, reviews and budgets persist in that file. Each user sees only their own gifts and occasions. The `data` folder is intentionally not included in the source ZIP; back it up if you want to preserve your data. Deleting it resets the app, including the admin account and example marketplace data.

## Features

- **Login:** validated registration and login, password hashing, HTTP-only session cookie and logout.
- **Dashboard:** gift counts, upcoming events, budget and purchased gifts at a glance.
- **Gift Ideas:** add, edit, delete, search and filter by category or purchase status. Record recipient, occasion, price and notes; mark gifts purchased. Save inspiration products to your list.
- **Occasions:** add, edit and delete birthdays and other occasions; set dates and reminder windows; see upcoming and past occasions.
- **Profile:** edit your name and overall gift budget; see planning and purchase totals on the dashboard.
- **Inspiration:** fictional products with their fictional owners and companies, mixed positive and negative sample reviews, plus the ability to write a review. There is no checkout, payment or real marketplace.
- **Admin:** admin-only view of registered accounts and **fictional** sellers, buyers, sales, revenue and profits. Profit is sample revenue minus sample cost; it is not real financial data.

### Reminders and Android installation

Reminders appear in the app when an occasion is within its reminder window. You can also select **Enable notifications** on the Occasions page and grant browser permission. Browser notifications are checked while Giftora is open; this app does **not** send background push notifications when the app/browser is closed. Occasion dates are one-time dates, not automatically recurring birthdays.

This project is a web app, **not a native Android APK**. It includes a web app manifest so it can be installed to an Android home screen from Chrome when hosted over **HTTPS** (open the site, then use Chrome's **Install app** or **Add to Home screen**). The server must remain accessible to the phone; installation does not make the app offline. Android native packaging and background push notifications would require additional Android/backend work.

## Production-style local run

```bash
npm install
npm run build
npm start
```

Open http://localhost:3001. The Express server serves both the built frontend and API. `PORT` can be set to use a different port. Use `npm test` to run the isolated API integration test.

## Important security note

This is a local project/demo, not a production-ready online marketplace. The requested admin password is publicly documented and is seeded on first launch. Do not expose this installation publicly with the default password. There is no password-reset flow, rate limiting, email verification, payments, production HTTPS configuration or background notification service. HTTPS and a secure deployment setup are necessary before real-world hosting. When setting `NODE_ENV=production`, cookies are marked Secure and therefore require HTTPS.

## Project structure

- `src/` — React interface and styling
- `server/index.js` — Express API and SQLite storage
- `public/` — illustration, logo and installable web app assets
- `tests/` — API integration tests
- `data/` — generated database (created on first run)
