# Digital Behavioral Identity Platform

A prototype that builds dynamic user identities from micro-interactions using a rule-based engine.

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env          # edit if needed
pip install -r requirements.txt
python seed.py                # load sample users
uvicorn app:app --reload
# API runs at http://localhost:8000
# Swagger docs at http://localhost:8000/docs
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

## Demo Accounts (after seeding)

| Email             | Password    |
|-------------------|-------------|
| alice@demo.com    | password123 |
| bob@demo.com      | password123 |
| carol@demo.com    | password123 |
| dave@demo.com     | password123 |

## How It Works

1. User logs in and submits interactions (category, price range, brand preference, decision time)
2. The Identity Engine recomputes attributes after every interaction
3. Dashboard shows the live identity with radar + bar charts
4. Simulation panel lets you enter a product and see predicted responses across all users

## Identity Engine Rules

| Attribute          | Rule                                                      |
|--------------------|-----------------------------------------------------------|
| Price Sensitivity  | Majority of price_range choices (low → High sensitivity)  |
| Brand Preference   | Majority of brand_preference choices                      |
| Decision Style     | Avg decision_time < 10s → Fast, > 20s → Slow             |
| Category Interests | Top 3 most interacted categories                          |
