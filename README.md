# 🐷 Treasure Piggy — Kid's Savings Adventure

A joyful, kid-friendly savings web app that syncs in real time across devices using **Firebase Hosting + Firestore**, so both parents can update the balance from their phones and kids can watch their treasure grow and celebrate level-ups!

## Features
- **Live Balance & Interactive Piggy Bank**: Animated counter, falling gold coins on deposits, happy piggy bounce, and tap-for-sparkles.
- **Earn & Spend Money**: One-tap kid-friendly presets (Chores, Allowance, Reading, Toys, Ice Cream, etc.), custom notes, and "Updated by" tags (Mom / Dad / Kid).
- **Transaction History**: Filter by All / Earned / Spent, with timestamps and easy Undo/Delete.
- **Level-Up Celebrations**: 7 Treasure Ranks (`$0` Coin Collector → `$500` Legendary Tycoon) with confetti fireworks, celebratory fanfare sounds, and a visual Treasure Map.
- **Secret Family URL**: Share a private link like `https://your-app.web.app/?vault=golden-dragon-8492` so only people with the link see your family's piggy bank.

---

## Run Locally (Instant Preview)
```bash
npm install
npm run dev
```
Without a `.env` file, the app runs in **Local Preview Mode** (saving to your browser's `localStorage`).

---

## Deploy to Firebase (Free Tier, Never Sleeps)

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. **Enable Firestore Database**
   - In the left menu, go to **Build → Firestore Database → Create database** (Production mode is fine — our `firestore.rules` will be deployed next).
3. **Register a Web App & Copy Config**
   - Click the **Web (`</>`)** icon on Project Overview, give it a nickname (e.g. `treasure-piggy`), and copy the `firebaseConfig` values.
   - Create a `.env` file from `.env.example` and paste those 6 values:
     ```bash
     cp .env.example .env
     ```
4. **Configure Your Secret Vault Token in `firestore.rules`**
   - Copy `firestore.rules.example` to `firestore.rules` (which is gitignored so your secret never goes to GitHub):
     ```bash
     cp firestore.rules.example firestore.rules
     ```
   - Replace `REPLACE_WITH_YOUR_SECRET_VAULT_TOKEN` in `firestore.rules` with a long, hard-to-guess random string (for example from `node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"`).
   - Firestore strictly rejects all reads and writes for any other `?vault=...` ID.
5. **Build & Deploy!**
   ```bash
   npm run build
   npx firebase-tools login
   npx firebase-tools use --add   # select your new Firebase project
   npx firebase-tools deploy
   ```
6. **Share Your Secret Family URL**
   - Firebase will print your live URL, e.g. `https://your-project.web.app`.
   - Open the exact URL with your secret vault token:
     `https://your-project.web.app/?vault=YOUR_SECRET_VAULT_TOKEN`
   - Bookmark it on both parents' phones! Visiting the root URL without `?vault=...` or with any wrong vault key shows a locked screen.
