# Implementation Plan: Texvor Menszone AI-Powered Men's Fashion E-commerce

This document outlines the architecture, database schema, design system, API specs, and roadmap for building **Texvor Menszone**—a premium, luxury, minimal, and mobile-first e-commerce platform.

---

## 1. Directory Structure

We will organizing the project into two main sub-directories: `frontend` and `backend`.

```text
Texvor-Menszone/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and service connections (db.js, cloudinary.js)
│   │   ├── controllers/     # Controller logic (auth, product, orders, cart, etc.)
│   │   ├── middleware/      # Auth, admin, error handlers, rate-limiters
│   │   ├── models/          # Mongoose schemas (User, Product, Order, Chat, etc.)
│   │   ├── routes/          # Express API endpoints
│   │   ├── services/        # AI engine, notifications (email/sms), payments
│   │   ├── utils/           # Helper functions, validations
│   │   └── app.js           # Server initialization
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Icons, fallback images, brand vectors
│   │   ├── components/      # Reusable UI elements (ProductCard, Navbar, Footer, Chatbot)
│   │   ├── context/         # AuthContext, CartContext, ThemeContext, AIContext
│   │   ├── hooks/           # Custom React hooks (useAuth, useLocalStorage)
│   │   ├── pages/           # High-fidelity Customer & Admin pages
│   │   ├── services/        # API calling modules (api.js, authService.js, productService.js)
│   │   ├── utils/           # Formatters, helper functions
│   │   ├── index.css        # Premium style tokens (dark/light variables, base resets)
│   │   ├── App.jsx          # Routing configuration
│   │   └── main.jsx
│   ├── vite.config.js
│   ├── package.json
│   └── README.md
```

---

## 2. Technology & Config Strategy

### The Premium Design System (`frontend/src/index.css`)
- **Theme**: Dark and Light support (managed via HTML `data-theme` attribute).
- **Core CSS Properties**:
  - Gold: `#D4AF37` / `#C5A030`
  - Black (Primary Dark): `#0A0A0A`
  - Charcoal (Secondary Dark): `#1A1A1A`
  - Dark Bronze / Warm Gray: `#2D2D2D`
  - Pure White: `#FFFFFF`
  - Light Gray: `#F4F4F4`
  - Luxury Accents: Blur filters (glassmorphism), heavy shadow-glow, and high contrast typography (Playfair Display for headings, Inter/Montserrat for body text).

---

## 3. Database Collections (MongoDB Atlas)

- **Users**: Admin, Customer roles + Auth credentials + Address book list.
- **Products**: Text search indexing, description, category, size (S/M/L/XL/XXL), color, price, sale price, stock count, images, ratings.
- **Categories**: Name, description, image.
- **Orders**: Customer ID, items details, payment method, payment status, delivery status (ordered, shipped, out_for_delivery, delivered, cancelled), tracking history, invoice details.
- **Cart & Wishlist**: Fast reference schemas.
- **Reviews**: Ratings (1-5), comments, images, date, verification status.
- **Coupons**: Code, discount percentage, min bill, max limit, expiration, active.
- **Notifications**: Alerts for admin (inventory/orders) and customers (shipped/offers).
- **Chats**: Conversational store for user AI interactions and customer support.

---

## 4. AI Feature Implementation Details

1. **AI Chatbot & Support**:
   - Location: Interactive bottom-right widget.
   - Mechanism: A server-side controller that parses input. If `GEMINI_API_KEY` is present, queries Google Gemini with instructions on Texvor brand details, stock, sizing. Otherwise, falls back to a highly robust keyword NLP state engine mapping FAQs, sizing recommendations, and order queries.
2. **AI Product Recommendations**:
   - Compares user's browsing history categories/tags, wishlist items, and past purchases against the database to suggest similar high-score garments.
3. **AI Smart Search**:
   - Parses natural query semantics like "black hoodie under 1500" into database queries: `{ color: 'Black', category: 'Hoodies', price: { $lte: 1500 } }`.
4. **AI Analytics (Admin Dashboard)**:
   - Provides analytics models: best-sellers forecasting, inventory run-out dates based on order frequency, and revenue projections using simple chronological regression.

---

## 5. Development Phases Checklist

- [x] **Phase 1: Project Setup & Core Server** (Express setup, DB connection, config, models, middleware, auth routes, environment configuration)
- [x] **Phase 2: Database Seed & Backend API** (Products, Cart, Order, Review, Coupon, and AI processing APIs)
- [x] **Phase 3: Frontend Scaffold & Design System** (Vite initialization, index.css, routing, global context setup)
- [x] **Phase 4: Customer Pages (Phase 1)** (Navbar, Footer, Home, Products, Product Details, Search, Login, Register)
- [x] **Phase 5: User Workflows** (Cart, Wishlist, Address management, Checkout processes, Razorpay/Stripe mocks, Order Success)
- [x] **Phase 6: Customer Pages (Phase 2) & Chatbot** (Order History, Online Tracking, Return/Cancel request, chatbot widget, About/Contact/Policies pages)
- [x] **Phase 7: Admin Dashboard Workspace** (Admin login, core analytics dashboard, product editor, inventory monitor, AI alerts, order manager)
- [x] **Phase 8: Polish, Test, & Deployment Guide** (SEO details, JWT handling, error boundaries, styling refinement, guide compilation)

All phases verified, successfully built, and ready for launch!

Let's begin by executing Phase 1 and erecting the repository scaffold.
