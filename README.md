# GIFTORA 💝

A colourful gift-planning app for thoughtful moments. It includes an Android app project and a responsive web interface. The standard experience has **five screens**: Login / registration, Dashboard, Gift Ideas, Occasions and Profile. The admin account has an additional, protected Admin page as requested.

## Use it on your phone without an APK

GIFTORA can be deployed as an **installable web app (PWA)**. Share the HTTPS link on WhatsApp. On an Android phone, open the link in **Chrome**, tap **⋮ → Install app** (or **Add to Home screen**) and confirm. On iPhone, open the link in **Safari**, tap **Share → Add to Home Screen**. The app icon opens GIFTORA in its own window. The ZIP is source code, not an Android installer. Sending an installable Android file through WhatsApp would require building and sending an APK; a link is easier for this version.

The app and its shared database must be online. An installed PWA is not a fully native or offline app. Reminders appear while the app is open; background reminders are not implemented.

## Vercel deployment and shared database

The cloud version uses Vercel Functions and **PostgreSQL**, not the local SQLite file. A PostgreSQL service (for example Neon via the Vercel Marketplace) must be provisioned separately. The database may have its own limits or charges; review the provider's terms. Data is shared between devices connecting to the same database.

1. In Vercel, open the **giftora** project and its Storage/Marketplace section. Create or connect a PostgreSQL database (such as Neon), and connect it to the project. Follow the provider's prompts. Ensure it adds `DATABASE_URL` or `POSTGRES_URL` to the project environment; use the provider's TLS-enabled connection string. Never commit the connection string to Git or send it in chat.
2. Under the project's **Settings → Environment Variables**, add `ADMIN_PASSWORD` for the appropriate deployment environments (Production, Preview, Development). Choose a strong secret, stored as sensitive/encrypted. The admin email is `admin@gmail.com`. Your previously requested password `admin1` is publicly known and **unsafe for an internet-accessible admin account**; choose a stronger one. The initial admin is created when the database is first initialized. Changing this variable later will not change an existing admin's password.
3. Deploy the project from the project branch and verify that registration, login and gift saving work. Environment changes require a new deployment. If Vercel Deployment Protection requires a Vercel login, adjust the project's protection settings before sharing the link. Ensure that your hosting plan allows public access.
4. Send the resulting **HTTPS Vercel link** on WhatsApp. Anyone opening it on a supported phone can install it as above.

The cloud tables and initial admin account initialize on the first API request. The curated retailer links live in `src/catalog.js`. Local data in `data/giftora.sqlite` is **not automatically migrated** to PostgreSQL. A database that has been connected but not initialized can take a few seconds on its first request.

**Security:** This is a project/demo, not a production-ready service. Authentication lacks rate limiting, email verification and password reset. Admin can see account emails. Never use the published demo password online or store sensitive data in this app until it is properly secured.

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

The server automatically creates `data/giftora.sqlite` the first time it runs. Accounts, saved gifts, occasions and budgets persist in that file. Each user sees only their own gifts and occasions. The `data` folder is intentionally not included in the source ZIP; back it up if you want to preserve your data. Deleting it resets the app, including the admin account and example marketplace data.

## Features

- **Login:** validated registration and login, password hashing, HTTP-only session cookie and logout.
- **Dashboard:** gift counts, upcoming events, budget and purchased gifts at a glance.
- **Gift Ideas:** add, edit, delete, search and filter by category or purchase status. Record recipient, occasion, price and notes; mark gifts purchased. Save inspiration products to your list.
- **Occasions:** add, edit and delete birthdays and other occasions; set dates and reminder windows; see upcoming and past occasions.
- **Profile:** edit your name and overall gift budget; see planning and purchase totals on the dashboard.
- **Shopping:** 40 curated product links to Amazon, Flipkart, Meesho and Myntra. Each gift opens its individual retailer listing. You can save a listing to your gift list and enter your own estimated price. Product images are shown where available; other cards use labelled illustrations. The catalogue is manually curated, not a live product feed: prices, stock, delivery, seller information and reviews must be checked on the retailer site. Purchases and payments happen there, not on Giftora.
- **Admin:** admin-only view of registered accounts and catalogue counts. External retailers do not share buyers, orders, revenue or profit with Giftora, so these are not shown.

## Optional: build the older Android wrapper APK

The Android project uses **Capacitor** to open the GIFTORA web interface inside an Android app. It is an installable APK after building, but it is **not a fully offline or independently native app**: login, data and the interface come from the GIFTORA server. For the simplest classroom demo, keep the server running on your computer and connect the phone to the same Wi-Fi. All phones connected to that server share its account database.

### What to install

- Node.js **22.13 or newer**, VS Code, and **Android Studio** (including the Android SDK). Android Studio must be able to download Gradle and the Android dependencies on its first build.
- Android SDK platform **35** and a **JDK 21** (Android Studio's bundled JDK is normally suitable). Set Gradle JDK in Android Studio under Settings → Build, Execution, Deployment → Build Tools → Gradle if prompted.
- Android phone running Android 6.0 or newer, or an Android Studio emulator.

### One-time setup and server address

1. Download and extract the project ZIP. Open the extracted folder in VS Code and run `npm install` in its terminal.
2. Connect the computer and phone to the **same private Wi-Fi**. Find the computer's local **IPv4** address: on Windows run `ipconfig` and look for IPv4 Address under the Wi-Fi adapter. On macOS/Linux use `ifconfig` or `ip addr`. It usually looks like `192.168.1.10` (your address will be different).
3. Set that address in the app, replacing the example below with **your own computer's IP**:
   ```bash
   npm run android:config -- http://192.168.1.10:3001
   npm run android:sync
   ```
   `android:sync` builds the interface and copies the Android configuration. If the IP changes, repeat both commands and build/install the APK again. Do not use `localhost` or `127.0.0.1` for a physical phone: that means the phone itself. For the Android emulator on the same computer, use `http://10.0.2.2:3001` instead.
4. In a VS Code terminal start the server and leave it running:
   ```bash
   npm start
   ```
   The server listens on port 3001. On the phone, first open `http://YOUR_COMPUTER_IP:3001` in Chrome to check the connection. If it cannot connect, allow Node.js/port 3001 through the computer firewall on private networks, check the IP and Wi-Fi, and disable any Wi-Fi client isolation. Never expose the demo server to public networks.

### Create and install the APK

1. Open Android Studio. Choose **Open** and select the project's **`android` folder**, not the project root. Let Gradle sync finish; install any requested SDK components.
2. Select the **debug** build variant. In the Build menu choose **Build APK(s)** (in some Android Studio versions: **Generate APK(s)** under Build → Generate Bundle(s) / APK(s)). Wait for the build to complete.
3. Find the file at `android/app/build/outputs/apk/debug/app-debug.apk`. Copy it to your phone using USB, Drive, or another transfer method. Open the APK on your phone and, if Android asks, allow the file manager to install apps from that source. Install and open **GIFTORA**.
4. Keep the computer server running. Log in with **admin@gmail.com** / **admin1**, or create a user account. The Admin page appears only for the admin.

Alternatively, connect a phone with USB debugging enabled (or start an emulator), select it in Android Studio, and press **Run** to install the debug app. A debug APK is intended for testing; a public release needs a signed release build and a secure hosted backend.

**Important:** The LAN HTTP example is for a trusted private demo only: HTTP does not encrypt passwords or other traffic. The Android shell permits cleartext traffic for this demo. For any real deployment, host the server behind HTTPS, configure the app with the HTTPS origin, remove cleartext support and change the default admin credential. This code is not production-hardened. The app cannot connect when the server is stopped or the network/address changes. The mobile APK and native Android build were not compiled in the original sandbox; build and test them with Android Studio on your computer.

### Reminders

Reminder cards appear when the app is open and an occasion is within its reminder window. The optional browser notification button depends on WebView/browser support and permission; notifications are **not** scheduled in the background when the app is closed. Occasion dates are one-time dates, not automatically recurring birthdays.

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

- `src/` — React interface, styling, curated retailer catalogue and saved listing references
- `api/` and `server/cloud.js` — Vercel API and PostgreSQL storage
- `server/index.js` — Express API and SQLite storage
- `public/` — illustration, logo and installable web app assets
- `android/` — Android Studio project and Gradle wrapper
- `capacitor.config.json` and `scripts/` — Android app/server configuration
- `tests/` — API integration tests
- `data/` — generated database (created on first run)
