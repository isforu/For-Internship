# INTERNIQO Production-Readiness Checklist

## Security & Access Control
- [x] `passwordHash`, verification tokens, reset tokens, and `pdfPath` excluded from API responses (`select: false` + `toJSON`)
- [x] HTTP-only JWT cookies with `secure: true`, `sameSite: 'none'` in production + `tokenVersion` revocation
- [x] Backend RBAC guards (`requireAuth`, `requireAdmin`, `requireStudent`) on every protected route
- [x] Registration & profile update strictly ignore client-supplied `role`
- [x] Helmet headers, strict CORS allowlist (returning 403 `AppError`), API rate limiting, 1 MB JSON body limit
- [x] Zod validation on auth, internships, tasks, submissions (URL protocol enforcement), reviews (required feedback), contact, payments, and certificates
- [x] Multer v2 whitelist (PDF/PNG/JPG/WEBP/ZIP/TXT/MD, max 3 files × 5 MB)
- [x] Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval(`, TODOs, or hardcoded secrets found in recursive source scan
- [x] Production startup asserts `MONGODB_URI`, `JWT_SECRET` (≥ 32 chars), and `CLIENT_URL`
- [x] Demo `seed.js` refuses to run in production unless `--force` is passed
- [x] Safe `createAdmin.js` script bootstraps admin from env vars (no hardcoded credentials)

## Payments & Certificates
- [x] Amounts derived strictly server-side from `application.certificateFeeSnapshot` (paise)
- [x] HMAC-SHA256 verification using `crypto.timingSafeEqual`
- [x] Raw-body Razorpay webhook mounted before `express.json()`
- [x] Webhook amount/currency verification, event ID idempotency, `refund.processed` support
- [x] 4-gate issuance enforcement including stale mandatory task protection
- [x] Unique compound indexes preventing duplicate enrollments and duplicate certificates
- [x] Privacy-safe public verification (excludes email, phone, payment metadata)
- [x] Owner/admin-only PDF download & revocation blocking non-admin downloads

## Manual Steps Required Before Going Live
- [ ] Provision **MongoDB Atlas** cluster & set `MONGODB_URI` in `server/.env`
- [ ] Generate & set `JWT_SECRET` (≥ 32 random bytes)
- [ ] Configure **Razorpay Live Keys** (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `VITE_RAZORPAY_KEY_ID`) and webhook URL
- [ ] Configure **SMTP credentials** for transactional emails (verification, password reset, review alerts, certificate issuance)
- [ ] Bootstrap authorized admin account via `node src/utils/createAdmin.js`
- [ ] Mount persistent disk or migrate `uploads/` + `certificates/` to object storage (S3/R2/Blob) before scaling horizontally
- [ ] Replace template legal policies (`/privacy-policy`, `/terms-and-conditions`, `/refund-policy`) with counsel-reviewed versions and real company support email
- [ ] Verify responsive layout manually on 390px mobile, tablet, and desktop viewports after live deployment
