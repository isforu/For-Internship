# INTERNIQO Certificate Payment & Issuance Workflow

## 4 Mandatory Issuance Gates

A certificate PDF is **never** generated automatically after checkout. Every credential must satisfy all four backend-enforced gates:

1. **Mandatory Tasks Approved**: Live database check confirms every mandatory task has an `Approved` latest submission with zero unresolved `Revision Required` statuses (protects against stale completion states).
2. **Internship Completed**: Backend Completion Engine has transitioned the student's `Application` to `Completed` with a recorded `completedAt` timestamp.
3. **Verified Payment**: A `Payment` document exists with `status: 'Paid'`, `razorpaySignatureVerified: true`, matching the database fee snapshot (never client-supplied amounts).
4. **Authorized Admin Approval**: An authenticated admin invokes `POST /api/admin/certificates/:id/approve`.

## Razorpay Security Guarantees

- **Amount Integrity**: Orders are always computed server-side from `application.certificateFeeSnapshot * 100` (paise).
- **Idempotency**: Optional `x-idempotency-key` header prevents duplicate order creation; `processedWebhookEventIds` deduplicates replayed webhook events.
- **Signature Verification**: HMAC-SHA256 verified using `crypto.timingSafeEqual` for both client checkout callbacks (`/api/payments/verify`) and raw-body webhooks (`/api/payments/webhook`).
- **Trusted Cross-Check**: When live Razorpay credentials are configured, `/api/payments/verify` fetches the payment from Razorpay's API and checks amount, currency, order ID, and status.
- **Webhook Events Supported**: `payment.captured` (with strict amount/currency validation), `payment.failed`, and `refund.processed`.

## Configuring Razorpay Webhooks

In the Razorpay Dashboard → **Settings → Webhooks**:
1. Add Endpoint URL: `https://<your-api-domain>/api/payments/webhook`
2. Set Secret matching `RAZORPAY_WEBHOOK_SECRET` in `server/.env`.
3. Enable events: `payment.captured`, `payment.failed`, `refund.processed`.

## Certificate PDF & Public Verification

- Generated in **A4 Landscape** using **PDFKit** with embedded **QRCode** linking to `/verify-certificate?id=INTQ-YYYY-XXXXXX`.
- Unique sequential IDs via MongoDB atomic `Counter`.
- Downloads (`/api/certificates/:id/download`) are restricted to the certificate owner or admin; revoked certificates are blocked for non-admin downloads.
- Public verification (`/api/certificates/verify/:certificateNumber`) reveals **only** non-private credential fields (`studentName`, `internshipTitle`, `domain`, `duration`, `issuingOrganization`, `issueDate`, `status`).
