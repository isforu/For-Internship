# INTERNIQO Database Schema & Indexing Documentation

Database: **MongoDB** via **Mongoose 8**

| Collection | Key Fields | Indexes & Integrity Constraints |
| ---------- | ---------- | ------------------------------- |
| `users` | `fullName`, `email`, `passwordHash` (`select:false`), `role` (`student`\|`admin`), `phone`, `college`, `branch`, `graduationYear`, `skills[]`, `githubProfile`, `linkedinProfile`, `portfolioUrl`, `isVerified`, `isActive`, `tokenVersion` | `email` unique; `role` index |
| `internships` | `title`, `slug`, `domain`, `summary`, `description`, `objectives[]`, `learningOutcomes[]`, `duration`, `durationWeeks`, `difficulty`, `certificateFee`, `currency`, `eligibility`, `skills[]`, `enrollmentStatus`, `isPublished`, `isFeatured`, `createdBy` | `slug` unique; text index on `title, domain, summary, skills`; `domain`, `difficulty`, `enrollmentStatus`, `isPublished`, `isFeatured` |
| `tasks` | `internshipId`, `title`, `description`, `learningObjectives[]`, `requirements[]`, `instructions`, `estimatedTime`, `deadline`, `order`, `isMandatory` | unique `{ internshipId: 1, order: 1 }` |
| `applications` | `studentId`, `internshipId`, `status` (`Enrolled`\|`Completed`\|`Withdrawn`), `enrolledAt`, `completedAt`, `certificateFeeSnapshot`, `termsAcceptedAt` | **unique `{ studentId: 1, internshipId: 1 }`** (duplicate enrollment prevention) |
| `submissions` | `studentId`, `internshipId`, `taskId`, `githubUrl`, `liveUrl`, `description`, `technologies[]`, `attachments[]`, `version`, `status`, `submittedAt` | `{ studentId: 1, taskId: 1, version: -1 }` |
| `reviews` | `submissionId`, `submissionVersion`, `adminId`, `decision`, `feedback`, `reviewedAt` | `submissionId` index |
| `payments` | `studentId`, `internshipId`, `amount` (paise), `currency`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignatureVerified`, `status`, `idempotencyKey`, `processedWebhookEventIds[]`, `refundId`, `refundedAt`, `refundReason`, `verifiedAt` | `razorpayOrderId` unique; `razorpayPaymentId` sparse unique; `idempotencyKey` sparse unique |
| `certificates` | `studentId`, `internshipId`, `certificateNumber`, `recipientNameSnapshot`, `internshipTitleSnapshot`, `domainSnapshot`, `durationSnapshot`, `issuingOrganization`, `startDate`, `endDate`, `completionDate`, `issueDate`, `status` (`Valid`\|`Revoked`), `approvedBy`, `pdfUrl`, `pdfPath` (`select:false`), `revokedAt`, `revocationReason` | `certificateNumber` unique; **unique `{ studentId: 1, internshipId: 1 }`** (duplicate issuance prevention) |
| `notifications` | `userId`, `title`, `message`, `type`, `isRead` | `userId`, `isRead` indexes |
| `auditlogs` | `actorId`, `action`, `entityType`, `entityId`, `metadata`, `ipAddress`, `timestamp` | `actorId`, `action`, `entityType`, `entityId`, `timestamp` |
| `contactmessages` | `fullName`, `email`, `category`, `subject`, `message`, `status` | timestamps |
| `counters` | `_id` (`certificate-YYYY`), `seq` | atomic `$inc` for unique sequential `INTQ-YYYY-XXXXXX` IDs |

> **Production Note:** In production (`NODE_ENV=production`), `autoIndex` is disabled for runtime performance. Run `mongoose.syncIndexes()` during scheduled migrations if adding new indexes.
