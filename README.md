# LIA Cloud Invoicing

Free cloud invoicing, PDF billing, multi-rail payment tracking, and receivables analytics — built as a unified React + Express serverless monorepo ready for single-deployment Vercel hosting.

- **Live URL**: [https://lia.zeap.lol](https://lia.zeap.lol)
- **Contact**: zeozeap@gmail.com

## Architecture

- **Frontend (`client/src/`)**: React 18, Material UI, Framer Motion, Recharts, i18next (`en`, `hi`, `es`, `fr`), Web Audio tactile feedback, interactive SVG flow & topology diagrams.
- **Backend (`client/lib/` + `client/api/index.js`)**: Express API (`auth`, `invoices`, `clients`, `products`, `analytics`, `payments`, `notifications`, `activity`, `email`, `feedback`, `newsletter`, `site-admin`) with MongoDB Atlas, Cloudinary, Resend/SMTP, and security hardening (strict CORS, rate limiting, NoSQL sanitization, HTTP-only JWT cookies, TOTP 2FA).

## Local Development

1. Copy `client/.env.example` to `client/.env` and fill in your MongoDB, JWT, SMTP/Resend, Cloudinary, and OAuth keys.
2. Install dependencies and run both client and backend:

```bash
cd client
npm install
npm run server   # Starts Express API on http://localhost:5000
npm start        # Starts React dev server on http://localhost:3000
```

## Single-Deployment Vercel Setup

`vercel.json` and `api/index.js` (as well as `client/vercel.json` and `client/api/index.js`) route `/api/*` to the serverless Express app and serve `client/build` for all frontend routes.

Add your environment variables from `client/.env.example` in your Vercel Project Settings before deploying.
