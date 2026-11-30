# DukaanVoice

AI-Powered Voice Bookkeeping and Store Management for Kirana Stores.

> **Tagline:** Speak Your Business. Manage It Smarter.

---

## About The Project

DukaanVoice is a voice-first web application designed for neighborhood kirana store owners. Instead of typing into complex software or writing on paper notebooks, shop owners speak their transactions naturally in English.

### Key Capabilities

- **Voice-First Input:** Real-time microphone listening with audio volume visualizer and instant transcription.
- **Voice Smart List & Billing:** Speak multi-item grocery lists; the AI transcribes and extracts quantities, units, and item prices into an interactive packing checklist with real-time bill calculations and 1-click WhatsApp receipt sharing.
- **Today's Two Profits Analysis:** Crystal-clear financial breakdown separating **Gross Trading Profit** (product sales margin before shop overheads) from **Net Operating Profit** (actual bottom-line profit after daily expenses) and liquid cash-in-till.
- **Natural Language Parsing:** Dual-mode parsing via Google Gemini API and offline fallback logic for extracting amounts, items, and transaction types.
- **Smart Bookkeeping:** Automated classification into Sales, Expenses, Credit purchases, and Repayments.
- **Customer Credit Ledger:** Track customer balances with quick WhatsApp payment reminder links.
- **Inventory Tracking:** Real-time stock counts with low-stock alerts.
- **Investor Pitch Deck:** Downloadable 5-slide PDF deck included in `DukaanVoice_Pitch_Deck.pdf`.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React, Recharts
- **Backend:** Node.js 22+, Express
- **Database:** SQLite (native `node:sqlite`)
- **Speech & AI:** Web Speech API, Web Audio API, Google Gemini Flash API

---

## One-Command Docker Setup

Start DukaanVoice with Docker (zero API keys or configuration required):

```bash
docker compose up --build
```

Then open in your browser:
- `http://localhost:3000` or `http://localhost:5000`

---

## Deployment on Render

This repository includes a `render.yaml` specification for fast deployment to Render.

### Steps:
1. Push this project to your GitHub repository:
   `https://github.com/shettysaikumar20/DukaanVoice`
2. Open [Render](https://render.com) and create a **New Web Service** (or use **Blueprint** with `render.yaml`).
3. Set the build settings:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Environment Variable:** `NODE_VERSION=22.11.0`
   - **Optional Variable:** `GEMINI_API_KEY` (if omitted, DukaanVoice uses its internal parser).
4. Deploy the service.

---

## Local Setup

### Requirements
- Node.js version 22 or higher
- npm

### Installation & Run

1. Clone repository:
   ```bash
   git clone https://github.com/shettysaikumar20/DukaanVoice.git
   cd DukaanVoice
   ```

2. Install dependencies:
   ```bash
   npm run install:all
   ```

3. Build and launch:
   ```bash
   npm run build
   npm start
   ```

4. Open `http://localhost:5000` in Google Chrome or Microsoft Edge.

---

## License

MIT License.
