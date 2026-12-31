# INTERNIQO

**Learn. Build. Submit. Achieve.**

INTERNIQO is a full-stack MERN internship management and certification platform where students complete real-world projects, submit GitHub and live URLs for evaluation, and earn QR-verifiable completion certificates.

## Key Features

- **Public Website:** Browse internships, view details, how it works, FAQs, contact support, and public certificate verification.
- **Student Portal:** Register/login, enroll in tracks, view assigned tasks, submit projects with version history, read feedback, pay certificate fees, and download PDF certificates.
- **Admin Portal:** Manage students, internships, tasks, submission reviews, payments, certificate approvals/revocations, analytics, and audit logs.
- **Security:** HTTP-only JWT cookies, role-based access control, Zod validation, Razorpay signature & webhook verification, and privacy-safe public verification.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Redux Toolkit, React Router, Axios, React Hook Form, Zod, Recharts
- **Backend:** Node.js, Express (ESM), MongoDB, Mongoose, JWT, `bcryptjs`, Multer, PDFKit, QRCode, Razorpay, Nodemailer
- **Testing:** Vitest, Supertest, React Testing Library

## Quick Start

```bash
# Backend
cd server
cp .env.example .env
npm install
npm run dev

# Frontend
cd client
cp .env.example .env
npm install
npm run dev
```

Configure `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL` in `server/.env` before starting. Razorpay and SMTP keys are optional for local development.

## Notice

Internships are task-based and unpaid (no stipend). A disclosed certificate fee applies after completing all mandatory tasks, and certificate issuance requires verified payment and admin approval.
