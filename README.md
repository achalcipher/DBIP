# 🧠 Digital Behavioral Identity Platform (DBIP)

> *Who are you, really? Not your name. Not your age. Your behavior.*

DBIP builds a **dynamic digital identity** for every user — not from boring surveys, but from how they actually behave. Every click, every preference, every micro-decision shapes who they are in the system. Companies can then use these identities to simulate real user responses before launching a product.

---

## ✨ What It Does

| Feature | Description |
|---|---|
| 🔐 Auth | Register & login with JWT-secured sessions |
| 🖱️ Interactions | Submit micro-interactions (category, price, brand, decision speed) |
| 🧬 Identity Engine | Rule-based engine computes your behavioral profile in real-time |
| 📊 Dashboard | Visualize your identity with radar charts and category bars |
| 🏢 Simulation | Companies input a product and see predicted Like / Neutral / Dislike across all users |

---

## 🧬 How Identity Is Built

No ML. No black box. Pure logic — transparent and explainable.

```
Price Sensitivity  →  majority of price range choices (low = high sensitivity)
Brand Preference   →  majority of branded vs generic choices
Decision Style     →  avg decision time < 10s = Fast, > 20s = Slow
Category Interests →  top 3 most interacted categories
```

Every new interaction **instantly updates** the profile. Watch your identity evolve in real-time.

---

## 🚀 Getting Started

**Backend** (Flask, no database needed — runs fully in memory)

```bash
cd backend
pip install -r requirements.txt
python app.py
# API live at http://localhost:8000
```

**Frontend** (React + Vite)

```bash
cd frontend
npm install
npm run dev
# App live at http://localhost:5173
```

---

## 🎭 Demo Accounts

Four pre-loaded users with randomized interaction histories — ready to explore on first launch.

| Email | Password |
|---|---|
| alice@demo.com | password123 |
| bob@demo.com | password123 |
| carol@demo.com | password123 |
| dave@demo.com | password123 |

---

## 🗂️ Project Structure

```
digital-behavioral-identity/
├── backend/
│   ├── app.py                  # Flask entry point
│   ├── store.py                # In-memory data store + demo seed
│   ├── config.py               # JWT config
│   ├── engine/
│   │   └── identity_engine.py  # Rule-based identity + simulation logic
│   └── routes/
│       ├── auth.py             # Register / Login / Me
│       ├── interactions.py     # Record interactions
│       ├── identity.py         # Fetch identity profile
│       └── simulation.py       # Product simulation across users
└── frontend/
    └── src/
        ├── components/
        │   ├── Auth/            # Login & Register UI
        │   ├── Dashboard/       # Identity profile + charts
        │   ├── Interactions/    # Micro-interaction form
        │   └── Simulation/      # Company simulation panel
        └── api/client.js        # Axios instance with JWT interceptor
```

---

## 🛠️ Tech Stack

- **Frontend** — React 18, React Router, Recharts, Axios
- **Backend** — Python 3, Flask, PyJWT, bcrypt
- **Storage** — In-memory (prototype) — no database required

---

## 💡 Built For

Final year project demonstrating the concept of **behavioral identity profiling** — a privacy-conscious alternative to traditional user surveys, where identity emerges naturally from interaction patterns.

---

<p align="center">Made with curiosity 🧠</p>
