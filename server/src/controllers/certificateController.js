import fs from 'node:fs';
import mongoose from 'mongoose';
import { Certificate } from '../models/Certificate.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { generateCertificatePdf } from '../services/certificateService.js';

export const downloadCertificate = asyncHandler(async (req, res) => {
  const idOrNumber = req.params.id;
  const query = mongoose.Types.ObjectId.isValid(idOrNumber)
    ? { _id: idOrNumber }
    : { certificateNumber: String(idOrNumber).toUpperCase() };

  const cert = await Certificate.findOne(query).select('+pdfPath');
  if (!cert) {
    throw new AppError('Certificate not found.', 404);
  }

  const isOwner = String(cert.studentId) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('Forbidden: you cannot download another student’s certificate.', 403);
  }

  if (cert.status === 'Revoked' && !isAdmin) {
    throw new AppError('This certificate has been revoked and cannot be downloaded.', 403);
  }

  // If a Valid certificate's PDF is missing on disk (e.g., seeded demo record), regenerate it cleanly
  if ((!cert.pdfPath || !fs.existsSync(cert.pdfPath)) && cert.status === 'Valid') {
    const verificationUrl = `${process.env.CLIENT_URL?.split(',')[0]?.trim() || 'http://localhost:5173'}/verify-certificate?id=${cert.certificateNumber}`;
    const { pdfPath } = await generateCertificatePdf({
      certificateNumber: cert.certificateNumber,
      studentName: cert.recipientNameSnapshot,
      internshipTitle: cert.internshipTitleSnapshot,
      domain: cert.domainSnapshot,
      duration: cert.durationSnapshot,
      startDate: cert.startDate || cert.issueDate,
      endDate: cert.endDate || cert.completionDate || cert.issueDate,
      issueDate: cert.issueDate,
      verificationUrl,
    });
    cert.pdfPath = pdfPath;
    await cert.save();
  }

  if (!cert.pdfPath || !fs.existsSync(cert.pdfPath)) {
    throw new AppError('Certificate PDF file is unavailable.', 404);
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${cert.certificateNumber}.pdf"`
  );
  fs.createReadStream(cert.pdfPath).pipe(res);
});
