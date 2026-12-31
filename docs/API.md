# INTERNIQO REST API Reference (Phase 2)

Base URL: `http://localhost:5000/api`

Authentication: HTTP-only cookie `interniqo_token` (automatically sent with `credentials: true`) or `Authorization: Bearer <jwt>`.

## 1. Public Endpoints

| Method | Route | Auth | Description |
| ------ | ----- | ---- | ----------- |
| `GET` | `/health` | Public | Health check & MongoDB connection state |
| `GET` | `/internships` | Public | Search, filter, sort & paginate published internships |
| `GET` | `/internships/:idOrSlug` | Public | Internship details, ordered tasks & related tracks |
| `GET` | `/certificates/verify/:certificateNumber` | Public | Privacy-safe certificate verification (`Valid` / `Revoked` / `Invalid`) |
| `POST` | `/contact` | Public | Submit validated support inquiry |

## 2. Authentication & Profile (`/api/auth`)

| Method | Route | Auth | Description |
| ------ | ----- | ---- | ----------- |
| `POST` | `/auth/register` | Public | Register student account (forces `role: 'student'`, sets HTTP-only cookie) |
| `POST` | `/auth/login` | Public | Verify bcrypt password, set HTTP-only JWT cookie |
| `POST` | `/auth/logout` | Any | Clear JWT cookie & log audit entry |
| `GET` | `/auth/me` | Auth | Current authenticated user profile |
| `PATCH` | `/auth/profile` | Auth | Update safe profile fields (`role` changes ignored) |
| `POST` | `/auth/verify-email` | Public | Verify SHA-256 hashed email token |
| `POST` | `/auth/forgot-password` | Public | Request 1-hour password reset token (enumeration-safe) |
| `POST` | `/auth/reset-password` | Public | Reset password & bump `tokenVersion` |

## 3. Student Endpoints (Role: `student`)

| Method | Route | Description |
| ------ | ----- | ----------- |
| `POST` | `/internships/:id/apply` | Enroll after confirming terms; prevents duplicates & closed tracks |
| `GET` | `/student/dashboard` | Real DB dashboard metrics & recent submissions |
| `GET` | `/student/internships` | Enrolled internships with task completion progress |
| `GET` | `/student/tasks` | Assigned tasks with latest submission status |
| `GET` | `/tasks/:id` | Single task instructions (requires enrollment) |
| `POST` | `/submissions` | Submit or resubmit versioned project (JSON or multipart, max 3 files × 5 MB) |
| `GET` | `/student/submissions` | Submission history with latest admin review |
| `POST` | `/payments/create-order` | Create Razorpay order using DB fee snapshot (only when Completed) |
| `POST` | `/payments/verify` | Verify HMAC-SHA256 Razorpay payment signature |
| `GET` | `/student/payments` | Student payment history |
| `GET` | `/student/certificates` | Student issued certificates |
| `GET` | `/certificates/:id/download` | Download PDF (owner or admin only; blocks revoked for non-admin) |
| `GET` | `/notifications` | In-app notifications & unread count |
| `PATCH` | `/notifications/:id/read` | Mark single notification read |
| `PATCH` | `/notifications/read-all` | Mark all notifications read |

## 4. Webhook Endpoint (Raw Body HMAC)

| Method | Route | Description |
| ------ | ----- | ----------- |
| `POST` | `/payments/webhook` | Verified using `express.raw()` + `RAZORPAY_WEBHOOK_SECRET`; idempotent by event ID |

## 5. Admin Endpoints (Role: `admin`)

| Method | Route | Description |
| ------ | ----- | ----------- |
| `GET` | `/admin/dashboard` | Live platform analytics & revenue summary |
| `GET` | `/admin/students` | Paginated student accounts |
| `PATCH` | `/admin/students/:id/status` | Activate/deactivate student account |
| `GET` | `/admin/internships` | List all internships (published & drafts) |
| `POST` | `/admin/internships` | Create internship |
| `PUT` | `/admin/internships/:id` | Update internship / toggle enrollment |
| `DELETE` | `/admin/internships/:id` | Delete internship & its tasks |
| `POST` | `/admin/tasks` | Create ordered task |
| `PUT` | `/admin/tasks/:id` | Update task |
| `DELETE` | `/admin/tasks/:id` | Delete task |
| `GET` | `/admin/submissions` | Filterable paginated submissions |
| `POST` | `/admin/submissions/:id/review` | Approve / Request Revision / Reject (triggers completion engine on Approve) |
| `GET` | `/admin/payments` | View payment records |
| `POST` | `/admin/payments/:id/refund` | Refund verified paid transaction |
| `GET` | `/admin/certificates` | List certificates |
| `POST` | `/admin/certificates/:id/approve` | Verify 4 conditions, generate `INTQ-YYYY-XXXXXX` PDF + QR |
| `POST` | `/admin/certificates/:id/revoke` | Revoke certificate with required reason |
| `GET` | `/admin/audit-logs` | Inspect platform audit logs |
| `GET` | `/admin/contact-messages` | Inspect submitted contact inquiries |
