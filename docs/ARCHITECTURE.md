# INTERNIQO System Architecture (Phase 1)

## Monorepo Layout

```text
INTERNIQO/
├── client/                  # React 18 + Vite + Tailwind CSS
│   └── src/
│       ├── components/
│       │   ├── common/      # Logo, Button, Badge, Modal, Accordion, InternshipCard, Skeletons, States, CertificatePreview
│       │   └── layout/      # Navbar, Footer, PublicLayout
│       ├── features/        # Redux Toolkit slices (authSlice)
│       ├── pages/
│       │   ├── public/      # Home, Internships, InternshipDetail, About, HowItWorks, VerifyCertificate, FAQ, Contact, Legal, 404
│       │   └── auth/        # Login, Register, ForgotPassword, ResetPassword
│       ├── services/        # Axios instance + publicService (live API + honest demo fallback)
│       ├── store/           # Redux store configuration
│       └── utils/           # constants, formatters, demoData
│
├── server/                  # Node.js + Express (ESM) + Mongoose
│   └── src/
│       ├── config/          # MongoDB connection
│       ├── controllers/     # publicController
│       ├── middleware/      # errorMiddleware, validateMiddleware
│       ├── models/          # User, Internship, Task, Application, Submission, Review, Payment, Certificate, Notification, AuditLog, ContactMessage
│       ├── routes/          # publicRoutes
│       ├── validators/      # Zod schemas
│       ├── utils/           # seed.js (clearly labeled demo seed data)
│       ├── app.js           # Express security stack (Helmet, CORS, Rate Limit, JSON, Cookies)
│       └── server.js        # Entrypoint
│
└── docs/
    └── ARCHITECTURE.md
```

## Public API Endpoints (Phase 1)

| Method | Endpoint | Purpose |
| ------ | -------- | ------- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/internships` | Filter, search, sort & paginate published internships |
| `GET` | `/api/internships/:idOrSlug` | Retrieve full internship details, ordered tasks & related tracks |
| `GET` | `/api/certificates/verify/:certificateNumber` | Public verification (privacy-safe fields only) |
| `POST` | `/api/contact` | Validated contact inquiry persistence |

## Key Security & Integrity Guarantees

1. **Duplicate Enrollment Prevention**: Unique compound index `{ studentId: 1, internshipId: 1 }` on `Application`.
2. **Duplicate Certificate Prevention**: Unique compound index `{ studentId: 1, internshipId: 1 }` plus unique `certificateNumber` on `Certificate`.
3. **Versioned Submissions**: Compound index `{ studentId: 1, taskId: 1, version: -1 }` on `Submission`.
4. **Payment Safety**: `amount` stored in smallest unit (paise), unique `razorpayOrderId`, sparse unique `razorpayPaymentId` & `idempotencyKey`.
5. **Privacy-Safe Verification**: `/api/certificates/verify/:certificateNumber` projects only non-sensitive credential fields.
