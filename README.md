# 🎙️ DukaanVoice

> **AI-Powered Voice Bookkeeping and Business Management for India's Kirana Stores**  
> *"Speak Your Business. Manage It Smarter."*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-dukaanvoice--qck4.onrender.com-brightgreen.svg?logo=render&logoColor=white)](https://dukaanvoice-qck4.onrender.com/)
[![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker&logoColor=white)](#one-command-docker-setup)
[![Node.js](https://img.shields.io/badge/Node.js-v22+-339933.svg?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38BDF8.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Database](https://img.shields.io/badge/Database-SQLite%20Native-003B57.svg?logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![AI Engine](https://img.shields.io/badge/AI-Gemini%20Flash%20%2B%20Local%20NLP-orange.svg)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

🌐 **Live Application:** [https://dukaanvoice-qck4.onrender.com/](https://dukaanvoice-qck4.onrender.com/)

---

## 🇮🇳 The Problem & Ground Reality

India is powered by over **13 million neighborhood Kirana stores**, accounting for over **$600 Billion in annual commerce** and supplying daily essentials to 1.4 billion citizens.

Despite the digital payment boom (UPI):
- **The Notebook Trap (*Bahi-Khata*):** Over **85% of Kirana merchants** still track daily credit (*Udhaar*), sales, and expenses in physical paper diaries. Pages tear, balances get forgotten, and debt recovery is delayed.
- **Keyboard & Screen Friction:** Behind a crowded shop counter, grocers cannot pause to type numbers, customer names, or item tags on small mobile screens.
- **The "Illusion of Profit":** Shopkeepers often confuse cash flow with true profit. When a customer pays back ₹1,000 of old debt, merchants mistakenly treat that as fresh income rather than an old balance sheet settlement.

---

## 💡 The DukaanVoice Solution

**DukaanVoice removes the keyboard entirely.**  
A shopkeeper simply taps the microphone and speaks naturally:
- *"Sold 5 kg rice for 300 rupees"*
- *"Ramesh took 200 rupees on credit for milk and sugar"*
- *"Paid 300 rupees shop electricity bill"*
- *"Suresh returned 500 rupees of his old balance"*

Within split seconds:
1. **Transcribes Speech Live:** Continuous audio streaming with real-time decibel level feedback.
2. **Understands Transaction Intent:** Automatically categorizes into **Sales**, **Expenses**, **Credit (Udhaar)**, or **Repayments**.
3. **Updates Accounts & Inventory:** Recalculates real-time daily profit, updates the customer's credit ledger, and adjusts stock levels without a single keystroke.

---

## 🚀 Key Features

### 1. 🎙️ Voice Bookkeeping (`/voice`)
- Large central microphone designed for non-technical shop owners.
- Real-time speech transcription with animated audio volume visualizer (`0-100%`).
- Auto-extracts amount, customer name, product item, and transaction category.
- One-touch confirmation drawer with spoken feedback reassurance.

### 2. 📝 Voice Smart List & Billing (`/list`) — *New!*
- **Multi-Item Voice Recognition:** Speak an entire grocery order at once:  
  *"2 packets milk 60, 5 kg rice 300, 1 kg sugar 45, 2 bottles oil 280 to Suresh on udhaar"*.
- **Itemized Packing Checklist:** Extracts items into a clean table with Name, Quantity, Unit, and Price.
- **Shelf Packing Checkboxes:** Check off items as they are collected from shelves.
- **Live Bill Calculation:** Real-time running total and item count.
- **1-Click WhatsApp Bill:** Generates an itemized receipt and opens WhatsApp to send directly to the customer.

### 3. 📊 Today's Two Profits Explained (`/`)
DukaanVoice educates shopkeepers on their real financial health by distinguishing between:
- **1. Gross Trading Profit (Product Margin):**  
  `Total Sales × 22% retail margin` — The direct markup earned from selling goods before paying shop overheads.
- **2. Net Operating Profit (Final Take-Home):**  
  `Gross Profit - Daily Operating Expenses` — Real bottom-line earnings retained in pocket after paying electricity, helper wages, tea, and rent.
- **Liquid Cash in Till:**  
  `(Cash Sales + Credit Repayments) - Cash Expenses` — Exact physical cash currently sitting in the register drawer.

### 4. 📒 Customer Credit (Udhaar) Ledger (`/records`)
- Track customer balances and full transaction histories.
- **1-Click WhatsApp Payment Reminders:** Pre-formatted polite payment reminders to recover credit without awkward confrontations.
- Filter by date, search transactions, and export records to CSV.

### 5. 📦 Store & Inventory Management (`/store`)
- Product catalog tracking wholesale cost price, selling price, and stock quantities.
- **Low-Stock Safety Alerts:** Automatic warnings when stock drops below threshold levels.

---

## 🏗️ Architecture

```
[Shopkeeper Speaks: English / Hindi / Telugu]
                     │
                     ▼
  [Web Speech API + Web Audio Volume Analyser]
                     │ (Continuous live transcription)
                     ▼
      [Unified Express Server (Node.js 22+)]
                     │
         ┌───────────┴───────────┐
         ▼                       ▼
[Google Gemini AI]      [Offline Local NLP Engine]
 (Cloud NLU API)         (Deterministic Regex Fallback)
         │                       │
         └───────────┬───────────┘
                     │
                     ▼
       [Native SQLite Database (`node:sqlite`)]
         - transactions
         - customers
         - products
         - transaction_items
                     │
                     ▼
          [React 18 + Tailwind CSS UI]
```

---

## 🐳 One-Command Docker Setup

DukaanVoice runs out of the box with zero external configuration or API keys:

```bash
# Clone the repository
git clone https://github.com/shettysaikumar20/DukaanVoice.git
cd DukaanVoice

# Start with Docker Compose
docker compose up --build
```

Open your browser at either:
- **`http://localhost:3000`** or **`http://localhost:5000`**

---

## 💻 Local Development Setup

### Requirements
- **Node.js**: `v22.0.0` or higher
- **npm**: `v10.0.0` or higher

### Steps:
```bash
# 1. Install all dependencies (root, server, and client)
npm run install:all

# 2. Build the React frontend
npm run build

# 3. Start the unified production server
npm start
```
Access the application at `http://localhost:5000`.

---

## ☁️ Deployment on Render

This repository is deployed live on Render:
🔗 **Live URL:** [https://dukaanvoice-qck4.onrender.com/](https://dukaanvoice-qck4.onrender.com/)

It includes a `render.yaml` blueprint for one-click deployment:

1. Connect `https://github.com/shettysaikumar20/DukaanVoice` to [Render](https://render.com).
2. Choose **Blueprint** or **Web Service**:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Environment Variable:** `NODE_VERSION=22.11.0`
3. Click **Deploy**.

---

## 🛡️ Resilience & Zero-Key Operation

- **No Secret Key Required:** If `GEMINI_API_KEY` is not provided, DukaanVoice seamlessly runs on its built-in offline local NLP parser.
- **Zero Cloud Costs:** Local SQLite database executes transactions with zero per-query fees and zero cloud latency.
- **Privacy First:** All shop financial records stay securely on the merchant's machine.

---

## 📑 Investor Pitch Deck Included

A 5-slide Executive Pitch Deck is included directly in this repository:
- **File:** [DukaanVoice_Pitch_Deck.pdf](DukaanVoice_Pitch_Deck.pdf)
- Covers:
  1. **Problem & Solution:** The $600B Kirana economy and keyboard elimination.
  2. **Target Market & TAM:** 13M+ Indian Kirana stores, $2.4B addressable SaaS market.
  3. **Dependencies & Resilience:** Failover mechanisms from cloud AI to local offline processing.
  4. **Go-To-Market Plan:** Wholesale mandi seeding, WhatsApp referral loops, and distributor distribution.

---

## 👤 Author & Hackathon Submission

- **Project Name:** DukaanVoice
- **Theme:** Livelihoods and small business
- **State:** Telangana
- **Author:** Shetty Sai Kumar (*Student — Vignana Bharathi Institute of Technology*)
- **License:** [MIT](LICENSE)
