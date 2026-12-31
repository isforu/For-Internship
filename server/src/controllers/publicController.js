import mongoose from 'mongoose';
import { Internship } from '../models/Internship.js';
import { Task } from '../models/Task.js';
import { Certificate } from '../models/Certificate.js';
import { ContactMessage } from '../models/SystemModels.js';

function escapeRegex(input = '') {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listInternships(req, res, next) {
  try {
    const {
      search = '',
      domain = '',
      difficulty = '',
      duration = '',
      enrollmentStatus = '',
      featured,
      sort = 'newest',
      page = 1,
      limit = 6,
    } = req.query;

    const filter = { isPublished: true };

    if (featured === 'true' || featured === true) {
      filter.isFeatured = true;
    }
    if (domain && domain !== 'All') {
      filter.domain = domain;
    }
    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty;
    }
    if (duration && duration !== 'All') {
      filter.duration = duration;
    }
    if (enrollmentStatus && enrollmentStatus !== 'All') {
      filter.enrollmentStatus = enrollmentStatus;
    }
    if (search.trim()) {
      const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: safeRegex },
        { domain: safeRegex },
        { summary: safeRegex },
        { skills: safeRegex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(24, Math.max(1, Number(limit) || 6));

    const sortMap = {
      newest: { createdAt: -1 },
      fee_asc: { certificateFee: 1 },
      fee_desc: { certificateFee: -1 },
      duration_asc: { durationWeeks: 1 },
      tasks_desc: { createdAt: -1 },
    };

    const [items, total] = await Promise.all([
      Internship.find(filter)
        .sort(sortMap[sort] || sortMap.newest)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Internship.countDocuments(filter),
    ]);

    const internshipIds = items.map((i) => i._id);
    const taskCounts = await Task.aggregate([
      { $match: { internshipId: { $in: internshipIds } } },
      { $group: { _id: '$internshipId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(taskCounts.map((t) => [String(t._id), t.count]));

    const data = items.map((item) => ({
      ...item,
      taskCount: countMap.get(String(item._id)) || 0,
    }));

    // Edge/browser micro-cache for public catalog listing
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');

    return res.json({
      success: true,
      data,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getInternshipDetail(req, res, next) {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug, isPublished: true }
      : { slug: idOrSlug.toLowerCase(), isPublished: true };

    const internship = await Internship.findOne(query).lean();
    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship program not found.',
      });
    }

    const [tasks, relatedRaw] = await Promise.all([
      Task.find({ internshipId: internship._id }).sort({ order: 1 }).lean(),
      Internship.find({ _id: { $ne: internship._id }, isPublished: true })
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(3)
        .lean(),
    ]);

    const relatedIds = relatedRaw.map((r) => r._id);
    const relatedCounts = await Task.aggregate([
      { $match: { internshipId: { $in: relatedIds } } },
      { $group: { _id: '$internshipId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(relatedCounts.map((t) => [String(t._id), t.count]));

    return res.json({
      success: true,
      data: {
        ...internship,
        taskCount: tasks.length,
        tasks,
      },
      related: relatedRaw.map((r) => ({ ...r, taskCount: countMap.get(String(r._id)) || 0 })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyPublicCertificate(req, res, next) {
  try {
    const certNumber = String(req.params.certificateNumber || '').trim().toUpperCase();
    if (!certNumber) {
      return res.status(400).json({
        success: false,
        message: 'Certificate number is required.',
      });
    }

    const cert = await Certificate.findOne({ certificateNumber: certNumber })
      .select(
        'certificateNumber recipientNameSnapshot internshipTitleSnapshot domainSnapshot durationSnapshot issuingOrganization issueDate status revokedAt revocationReason'
      )
      .lean();

    if (!cert) {
      return res.status(404).json({
        success: false,
        found: false,
        status: 'Invalid',
        message: 'Certificate not found.',
      });
    }

    // Strict privacy: expose ONLY public credential verification fields
    return res.json({
      success: true,
      found: true,
      status: cert.status,
      certificate: {
        certificateNumber: cert.certificateNumber,
        studentName: cert.recipientNameSnapshot,
        internshipTitle: cert.internshipTitleSnapshot,
        domain: cert.domainSnapshot,
        duration: cert.durationSnapshot,
        issuingOrganization: cert.issuingOrganization,
        issueDate: cert.issueDate,
        status: cert.status,
        ...(cert.status === 'Revoked'
          ? {
              revokedAt: cert.revokedAt,
              revocationReason: cert.revocationReason || 'Revoked by authorized administrator.',
            }
          : {}),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createContactMessage(req, res, next) {
  try {
    const saved = await ContactMessage.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Your inquiry has been received. Our support team will respond shortly.',
      id: saved._id,
    });
  } catch (err) {
    return next(err);
  }
}
