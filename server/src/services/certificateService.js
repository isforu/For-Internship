import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { Counter } from '../models/SystemModels.js';
import { Application } from '../models/Application.js';
import { Payment } from '../models/Payment.js';
import { Task } from '../models/Task.js';
import { Submission } from '../models/Submission.js';
import { evaluateAndUpdateCompletion } from './completionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOGO_PATH = path.resolve(__dirname, '../assets/interniqo-logo-dark.png');
const SIGNATURE_PATH = path.resolve(__dirname, '../assets/ceo-signature.png');
const CERT_DIR = path.resolve(process.cwd(), 'certificates');

export async function generateCertificateNumber() {
  const year = new Date().getFullYear();
  const counterId = `certificate-${year}`;
  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );
  return `INTQ-${year}-${String(counter.seq).padStart(6, '0')}`;
}

export async function checkCertificateEligibility({ studentId, internshipId }) {
  const application = await Application.findOne({ studentId, internshipId }).lean();
  if (!application) {
    return {
      eligible: false,
      reasons: ['Student is not enrolled in this internship.'],
      gates: {
        internshipCompleted: false,
        allMandatoryApproved: false,
        paymentVerified: false,
      },
    };
  }

  const reasons = [];

  // Always live-verify mandatory tasks so stale completion states cannot bypass review
  const mandatoryTasks = await Task.find({ internshipId, isMandatory: true })
    .select('_id title')
    .lean();

  let allMandatoryApproved = false;
  if (mandatoryTasks.length === 0) {
    reasons.push('No mandatory tasks are configured for this internship.');
  } else {
    const subs = await Submission.find({
      studentId,
      internshipId,
      taskId: { $in: mandatoryTasks.map((t) => t._id) },
    })
      .sort({ taskId: 1, version: -1 })
      .lean();
    const latestByTask = new Map();
    for (const s of subs) {
      const k = String(s.taskId);
      if (!latestByTask.has(k)) latestByTask.set(k, s);
    }
    const approvedCount = mandatoryTasks.filter(
      (t) => latestByTask.get(String(t._id))?.status === 'Approved'
    ).length;
    const unresolvedRevisions = mandatoryTasks.filter(
      (t) => latestByTask.get(String(t._id))?.status === 'Revision Required'
    ).length;

    allMandatoryApproved =
      approvedCount === mandatoryTasks.length && unresolvedRevisions === 0;

    if (!allMandatoryApproved) {
      reasons.push(
        `All mandatory tasks must be approved with zero pending revisions (${approvedCount}/${mandatoryTasks.length} approved).`
      );
    }
  }

  let internshipCompleted = application.status === 'Completed';
  if (!internshipCompleted && allMandatoryApproved) {
    const compCheck = await evaluateAndUpdateCompletion({ studentId, internshipId });
    internshipCompleted = Boolean(compCheck.completed);
  }
  if (!internshipCompleted) {
    reasons.push('Internship must be marked Completed before certificate issuance.');
  }

  const paidPayment = await Payment.findOne({
    studentId,
    internshipId,
    status: 'Paid',
    razorpaySignatureVerified: true,
  }).lean();

  const paymentVerified = Boolean(paidPayment);
  if (!paymentVerified) {
    reasons.push('Verified certificate fee payment is required before issuance.');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    gates: {
      internshipCompleted,
      allMandatoryApproved,
      paymentVerified,
    },
    application,
    payment: paidPayment || null,
  };
}

export async function generateCertificatePdf({
  certificateNumber,
  studentName,
  internshipTitle,
  domain,
  duration,
  startDate,
  endDate,
  issueDate,
  verificationUrl,
}) {
  if (!fs.existsSync(CERT_DIR)) {
    fs.mkdirSync(CERT_DIR, { recursive: true });
  }

  const safeFileName = `${certificateNumber.replace(/[^A-Z0-9-]/gi, '')}.pdf`;
  const pdfPath = path.join(CERT_DIR, safeFileName);
  const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
    width: 180,
    margin: 1,
    color: { dark: '#142D5C', light: '#FFFFFF' },
  });
  const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

  const formatDate = (d) =>
    d
      ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
          new Date(d)
        )
      : '—';

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 40,
    });
    const stream = fs.createWriteStream(pdfPath);
    doc.pipe(stream);

    const w = doc.page.width;
    const h = doc.page.height;

    // White background & crisp double borders
    doc.rect(0, 0, w, h).fill('#FFFFFF');
    doc.lineWidth(3).strokeColor('#142D5C').rect(24, 24, w - 48, h - 48).stroke();
    doc.lineWidth(1).strokeColor('#3867E8').rect(34, 34, w - 68, h - 68).stroke();

    // Brand logo header
    if (fs.existsSync(LOGO_PATH)) {
      const logoW = 185;
      doc.image(LOGO_PATH, (w - logoW) / 2, 48, { width: logoW });
    } else {
      doc
        .fillColor('#142D5C')
        .font('Helvetica-Bold')
        .fontSize(22)
        .text('INTERNIQO', 0, 62, { align: 'center' });
      doc
        .fillColor('#7C5CE7')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('LEARN. BUILD. SUBMIT. ACHIEVE.', 0, 90, { align: 'center', characterSpacing: 2 });
    }

    doc
      .fillColor('#3867E8')
      .font('Helvetica-Bold')
      .fontSize(26)
      .text('CERTIFICATE OF INTERNSHIP COMPLETION', 0, 148, { align: 'center', width: w });

    doc
      .fillColor('#697386')
      .font('Helvetica')
      .fontSize(14)
      .text('This is to certify that', 0, 192, { align: 'center', width: w });

    doc
      .fillColor('#142D5C')
      .font('Helvetica-Bold')
      .fontSize(34)
      .text(studentName, 60, 220, { align: 'center', width: w - 120 });

    doc
      .moveTo(w / 2 - 170, 267)
      .lineTo(w / 2 + 170, 267)
      .lineWidth(1.5)
      .strokeColor('#3867E8')
      .stroke();

    doc
      .fillColor('#172033')
      .font('Helvetica')
      .fontSize(14)
      .text('has successfully completed the', 0, 284, { align: 'center', width: w });

    doc
      .fillColor('#142D5C')
      .font('Helvetica-Bold')
      .fontSize(20)
      .text(`${(domain || internshipTitle).toUpperCase()} INTERNSHIP`, 60, 310, {
        align: 'center',
        width: w - 120,
      });

    doc
      .fillColor('#697386')
      .font('Helvetica')
      .fontSize(12)
      .text(
        `Duration: ${duration || '—'}   |   Start Date: ${formatDate(startDate)}   |   Completion Date: ${formatDate(endDate)}`,
        0,
        348,
        { align: 'center', width: w }
      );

    // Bottom left metadata
    doc
      .fillColor('#142D5C')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text(`Certificate ID: ${certificateNumber}`, 62, h - 130);
    doc
      .fillColor('#697386')
      .font('Helvetica')
      .fontSize(10)
      .text(`Issue Date: ${formatDate(issueDate)}`, 62, h - 112);
    doc
      .fillColor('#3867E8')
      .font('Helvetica')
      .fontSize(9)
      .text(`Verify: ${verificationUrl}`, 62, h - 94, { width: 320 });

    // Bottom center CEO signature
    if (fs.existsSync(SIGNATURE_PATH)) {
      const sigW = 122;
      doc.image(SIGNATURE_PATH, (w - sigW) / 2, h - 154, { width: sigW });
    }
    doc
      .moveTo(w / 2 - 80, h - 98)
      .lineTo(w / 2 + 80, h - 98)
      .lineWidth(1)
      .strokeColor('#94A3B8')
      .stroke();
    doc
      .fillColor('#142D5C')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('Authorized Signatory', w / 2 - 80, h - 90, { align: 'center', width: 160 });
    doc
      .fillColor('#697386')
      .font('Helvetica')
      .fontSize(9)
      .text('CEO, INTERNIQO', w / 2 - 80, h - 75, { align: 'center', width: 160 });

    // Bottom right QR code
    doc.image(qrBuffer, w - 154, h - 160, { width: 92, height: 92 });
    doc
      .fillColor('#697386')
      .font('Helvetica')
      .fontSize(8)
      .text('Scan to verify', w - 154, h - 64, { width: 92, align: 'center' });

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return { pdfPath, fileName: safeFileName };
}
