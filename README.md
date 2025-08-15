# Realtime Stock Sentiment (Next.js + Vercel + Firebase)

A minimal, cloud-friendly app that shows realtime sentiment for popular stock tickers by analyzing the tone of recent news headlines.

- Frontend: Next.js 14 (App Router) + React 18
- API: Next.js API Route `/api/news` (server-side fetch to NewsAPI)
- Auth: Firebase Auth (Google Sign-In)
- Sentiment: `sentiment` npm package (simple rule-based scoring)
- Deploy: Vercel (recommended). Firebase is used only for Auth here.

## Features

- Watchlist editor (default: AAPL, MSFT, TSLA, AMZN, GOOGL)
- News fetched via NewsAPI, scored, aggregated per ticker and overall
- Google Sign-In (Firebase) for a quick, familiar login
- Dark UI with simple cards and badges

---

## 1) Local Setup

1. Clone or open this folder.
2. Create `.env.local` by copying the example and filling in values:

```
cp .env.local.example .env.local
```

3. Install dependencies and run dev server:

```
npm install
npm run dev
```

4. Open http://localhost:3000

### Environment variables

- NEWSAPI_KEY: Your NewsAPI key (https://newsapi.org/)
- NEXT_PUBLIC_FIREBASE_API_KEY
- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
- NEXT_PUBLIC_FIREBASE_PROJECT_ID
- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
- NEXT_PUBLIC_FIREBASE_APP_ID

Create a Firebase project and enable Google Sign-In in Firebase Auth. Add your development domain (localhost) and production domain (Vercel) to the authorized domains list in Firebase console.

---

## 2) Firebase Setup (Auth only)

1. Go to Firebase Console → Add project
2. Enable Authentication → Sign-in method → Google → Enable
3. From Project settings → General → Your apps → Web app, copy the Firebase config into `.env.local` with NEXT_PUBLIC_ prefixes as shown.
4. In Authentication → Settings → Authorized domains, add your local and production domains.

Note: We do not use Firestore yet. If you want personalized watchlists synced per user, Firestore can be added later.

---

## 3) Deploy to Vercel

1. Push this repo to GitHub
2. Import to Vercel
3. In Vercel project settings → Environment Variables, set:
   - NEWSAPI_KEY
   - The NEXT_PUBLIC_FIREBASE_* values
4. Deploy. That’s it. The `/api/news` route runs on Vercel serverless functions.

---

## 4) Project Structure

```
src/
  app/
    api/
      news/route.ts      # API route to NewsAPI
    globals.css          # global styles
    layout.tsx           # root layout
    page.tsx             # dashboard
  lib/
    firebase.ts          # Firebase init and helpers
    sentiment.ts         # sentiment scoring utils
public/
package.json
next.config.mjs
```

---

## 5) Notes and Next Steps

- Rate limits: NewsAPI has free tier limits. We cache server responses for 60 seconds.
- Better queries: Map ticker → company name for more relevant news.
- Realtime: To push updates instantly, schedule a background fetch (CRON) and store in Firestore, or poll every 60s on the client.
- Personalization: Store user watchlists in Firestore with security rules.
- Alternative sources: Reddit, Twitter/X, or paid market data APIs.

---

## Scripts

- npm run dev – start dev server
- npm run build – production build
- npm run start – start production server locally