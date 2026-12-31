import { Router } from 'express';
import {
  createContactMessage,
  getInternshipDetail,
  listInternships,
  verifyPublicCertificate,
} from '../controllers/publicController.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import { contactSchema } from '../validators/publicValidators.js';
import { getDbStatus } from '../config/db.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'INTERNIQO API',
    phase: 'Phase 2 - Full Backend',
    database: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Public internship catalog
router.get('/internships', listInternships);
router.get('/internships/:idOrSlug', getInternshipDetail);

// Public certificate verification (no private student data exposed)
router.get('/certificates/verify/:certificateNumber', verifyPublicCertificate);

// Public contact inquiry submission
router.post('/contact', validateRequest(contactSchema), createContactMessage);

export default router;
