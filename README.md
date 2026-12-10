# 🐷 Treasure Piggy — Kid's Savings Adventure

A joyful, kid-friendly savings web app that syncs in real time across devices using **Firebase Hosting + Firestore + Google Sign-In**, so both parents can update the balance from their phones and kids can watch their treasure grow and celebrate level-ups!

## Features
- **Live Balance & Interactive Piggy Bank**: Animated counter, falling gold coins on deposits, happy piggy bounce, and tap-for-sparkles.
- **Earn & Spend Money**: One-tap kid-friendly presets (Chores, Allowance, Reading, Toys, Ice Cream, etc.), custom notes, and automatic **Mom / Dad** tagging from the signed-in Google account.
- **Transaction History**: Filter by All / Earned / Spent, with timestamps and easy Undo/Delete.
- **Level-Up Celebrations**: 7 Treasure Ranks (`$0` Coin Collector → `$500` Legendary Tycoon) with confetti fireworks, celebratory fanfare sounds, and a visual Treasure Map.
- **Parent-Only Google Sign-In**: Locked to Mom and Dad's specific Google accounts in both the app and Firestore security rules, with a clean short URL (`https://your-app.web.app`).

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
3. **Enable Google Sign-In**
   - Go to **Build → Authentication → Get started → Sign-in method → Google → Enable** and click **Save**.
4. **Register a Web App & Copy Config**
   - Click the **Web (`</>`)** icon on Project Overview, give it a nickname (e.g. `treasure-piggy`), and copy the `firebaseConfig` values.
   - Create a `.env` file from `.env.example` and paste those values along with `VITE_VAULT_ID`, `VITE_MOM_EMAIL`, and `VITE_DAD_EMAIL`:
     ```bash
     cp .env.example .env
     ```
5. **Configure Parent Emails in `firestore.rules`**
   - Copy `firestore.rules.example` to `firestore.rules` (which is gitignored so personal emails never go to GitHub):
     ```bash
     cp firestore.rules.example firestore.rules
     ```
   - Replace `mom@example.com` and `dad@example.com` in `firestore.rules` with your two Google email addresses.
6. **Build & Deploy!**
   ```bash
   npm run build
   npx firebase-tools login
   npx firebase-tools use --add   # select your new Firebase project
   npx firebase-tools deploy
   ```
7. **Open Your Short Family URL**
   - Open `https://your-project.web.app` on both parents' phones, sign in once with Google, and add it to your Home Screen!
