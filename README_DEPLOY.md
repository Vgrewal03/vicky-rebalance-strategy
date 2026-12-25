# Vicky Grewal Rebalance Strategy — Netlify Deployment Guide

Ye 100% free, zero-TradingView, zero-API-key web app hai jo **CoinMetrics Community API v4** se live daily MVRV, Realized Cap, Price, aur **USD/INR** FX rate pull karta hai.

## Files Included
- `index.html` — Main responsive WebApp (40 verified coins, interactive charts, live rebalance calculator, hover triangles, next buy/trim trigger projections, 20-level grid table)
- `netlify/functions/mvrv.js` — Free serverless proxy (browser CORS fix + 4-hour CDN caching)
- `netlify.toml` — Netlify build & functions configuration

## Deploy on Netlify (2 Minutes, ₹0 Cost)
1. **GitHub par push karein (Recommended — taaki serverless function active ho):**
   - Ek naya private ya public GitHub repository banayein.
   - Ye saari files (`index.html`, `netlify.toml`, aur `netlify/functions/mvrv.js`) upload/push kar dein.
2. **Netlify par connect karein:**
   - [app.netlify.com](https://app.netlify.com) par login karein → **Add new site** → **Import an existing project** → apna GitHub repo select karein.
   - Build command blank chhodein, Publish directory `.` rakhein (auto-detected from `netlify.toml`).
   - **Deploy site** click karein!
3. **Live URL mil jayega** — e.g. `https://vicky-rebalance.netlify.app`. Kisi ko bhi share karein: bina login ya API key ke apna Cash & Coin holdings daal kar exact aaj ka rebalance amount check kar sakte hain.

## Verified 40 Free Coins Supported
BTC, ETH, XRP, DOGE, ADA, LTC, LINK, BCH, ETC, XLM, ALGO, AAVE, UNI, QNT, ICP, LDO, DASH, ZEC, COMP, CRV, SNX, SUSHI, BAT, MANA, 1INCH, BAL, DCR, DGB, GNT, KNC, LPT, OMG, REN, UMA, WBTC, XVG, YFI, ZRX, PAXG (Gold), XAUT (Gold).

*(Disclaimer: Educational & portfolio-calculation tool only. Not SEBI-registered financial advice.)*
