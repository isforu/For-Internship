# INTERNIQO Deployment Guide

## Stack Overview
- **Frontend**: Vercel (`INTERNIQO/client`, React 18 + Vite + Tailwind CSS)
- **Backend**: Render Web Service (`INTERNIQO/server`, Node.js + Express ESM)
- **Database**: MongoDB Atlas (M0/M10+ cluster)
- **Payments**: Razorpay (Orders + HMAC Signature + Raw-Body Webhooks)
- **Email**: SMTP provider via Nodemailer (Resend, Brevo, SES, or Gmail App Password)

---

## 1. MongoDB Atlas Setup
See [MONGODB_ATLAS_SETUP.md](./MONGODB_ATLAS_SETUP.md) for creating your cluster, database user, IP allowlist, and SRV connection string.

## 2. Backend Deployment (Render)
1. Push your repository to GitHub (confirm `.env` is ignored via `.gitignore`).
2. Create a new **Blueprint** or **Web Service** on Render pointing to `INTERNIQO/server` (using [server/render.yaml](../server/render.yaml)).
3. Configure environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=mongodb+srv://...`
   - `JWT_SECRET=<min-32-char-random-secret>`
   - `CLIENT_URL=https://your-frontend.vercel.app` (comma-separate multiple origins if needed)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `ADMIN_EMAIL`
4. Verify health check: `GET https://<your-api>.onrender.com/api/health` returns `"database": "connected"`.
5. **Bootstrap your real Admin account** (never hardcode credentials):
   ```bash
   ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="StrongPassword123!" ADMIN_NAME="Admin" node src/utils/createAdmin.js
   ```
6. **Persistent PDF Storage Note**: Render's ephemeral disk resets on redeploy. Before high-volume production issuance, configure persistent disk mounting for `server/certificates/` and `server/uploads/` OR migrate PDF/attachment storage to S3/Cloudflare R2/Vercel Blob.

## 3. Frontend Deployment (Vercel)
1. Import the GitHub repository in Vercel and set **Root Directory** to `INTERNIQO/client`.
2. Build Command: `npm run build` · Output Directory: `dist`.
3. Add environment variables:
   - `VITE_API_URL=https://<your-api>.onrender.com/api`
   - `VITE_APP_NAME=INTERNIQO`
   - `VITE_RAZORPAY_KEY_ID=rzp_live_...` (public key only — never put `KEY_SECRET` in frontend!)
4. `client/vercel.json` automatically configures SPA fallback routing and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

## 4. Razorpay Webhook Setup
1. Open Razorpay Dashboard → **Settings → Webhooks**.
2. Endpoint: `https://<your-api>.onrender.com/api/payments/webhook`
3. Secret: exact value of `RAZORPAY_WEBHOOK_SECRET`.
4. Events: `payment.captured`, `payment.failed`, `refund.processed`.

## 5. Cross-Site Cookies Check
Because `client` (Vercel) and `server` (Render) run on different domains in production:
- `tokenService.js` automatically sets `httpOnly: true`, `secure: true`, `sameSite: 'none'` when `NODE_ENV=production`.
- `CLIENT_URL` on Render must match your exact HTTPS Vercel origin (no trailing slash).
- For the cleanest cookie experience in Safari/strict browsers, map custom subdomains under the same root domain (e.g., `app.yourdomain.com` and `api.yourdomain.com`).
