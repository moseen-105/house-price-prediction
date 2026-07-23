# Texvor Menszone — Premium Men's Fashion E-commerce

This repository houses the full-stack, AI-powered e-commerce platform for **Texvor Menszone** — designed with a luxury, minimal, dark-themed editorial aesthetic.

---

## 🚀 Quick Start Guide

### 1. Database & Server Setup (Backend)
Navigate to the `/backend` folder:
```bash
cd backend
npm install
```
Configure environment variables in `backend/.env` (see `backend/.env.example`).
To seed the database with initial products, categories, coupons, and mock accounts:
```bash
npm run seed
```
To run the server locally on port `5000`:
```bash
npm start
# or watch mode
npm run dev
```

### 2. Shop Client Setup (Frontend)
Navigate to the `/frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
Client will launch on `http://localhost:3000`. All api requests are proxied directly to `http://localhost:5000` via `vite.config.js`.

---

## 🔑 Seeder Credentials
The database seeder creates two pre-configured accounts:

### 🤵 Admin Credentials (full dashboard insights, order milestones adjustments, creation tools)
*   **Email**: `admin@texvor.com`
*   **Password**: `adminpassword123`

### 🛍️ Client / Customer Credentials (cart, checkout flows, order trackers, wishlist)
*   **Email**: `customer@texvor.com`
*   **Password**: `customerpassword123`

---

## 🎨 Technology Selection
*   **Frontend**: React (Vite), React Router v6, Axios, Vanilla CSS Variables.
*   **Backend**: Node.js/Express, MongoDB (Mongoose), JWT, Bcrypt.
*   **Aesthetics**: Minimal luxury dark layout, glassmorphism headers, interactive NLP smart search parser, active visual tracking timeline progress bars, SVG revenue forecasts curves.
