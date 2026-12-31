import { api } from './api';
import { DEMO_CERTIFICATES, DEMO_INTERNSHIPS } from '../utils/demoData';

function filterAndPaginateDemo(params = {}) {
  const {
    search = '',
    domain = '',
    difficulty = '',
    duration = '',
    enrollmentStatus = '',
    sort = 'newest',
    featured,
    page = 1,
    limit = 6,
  } = params;

  let list = [...DEMO_INTERNSHIPS].filter((item) => item.isPublished);

  if (featured) {
    list = list.filter((item) => item.isFeatured);
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.skills.some((s) => s.toLowerCase().includes(q))
    );
  }
  if (domain && domain !== 'All') {
    list = list.filter((item) => item.domain.toLowerCase() === domain.toLowerCase());
  }
  if (difficulty && difficulty !== 'All') {
    list = list.filter((item) => item.difficulty === difficulty);
  }
  if (duration && duration !== 'All') {
    list = list.filter((item) => item.duration === duration);
  }
  if (enrollmentStatus && enrollmentStatus !== 'All') {
    list = list.filter((item) => item.enrollmentStatus === enrollmentStatus);
  }

  switch (sort) {
    case 'fee_asc':
      list.sort((a, b) => a.certificateFee - b.certificateFee);
      break;
    case 'fee_desc':
      list.sort((a, b) => b.certificateFee - a.certificateFee);
      break;
    case 'duration_asc':
      list.sort((a, b) => a.durationWeeks - b.durationWeeks);
      break;
    case 'tasks_desc':
      list.sort((a, b) => b.taskCount - a.taskCount);
      break;
    default:
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
  }

  const total = list.length;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Number(limit) || 6);
  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  const start = (pageNum - 1) * limitNum;

  return {
    data: list.slice(start, start + limitNum),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    },
    source: 'demo',
  };
}

export async function fetchInternships(params = {}) {
  try {
    const res = await api.get('/internships', { params });
    return {
      data: res.data.data || [],
      pagination: res.data.pagination || { page: 1, limit: 6, total: 0, totalPages: 1 },
      source: 'live',
    };
  } catch {
    return filterAndPaginateDemo(params);
  }
}

export async function fetchInternshipBySlug(slugOrId) {
  try {
    const res = await api.get(`/internships/${encodeURIComponent(slugOrId)}`);
    return {
      data: res.data.data,
      related: res.data.related || [],
      source: 'live',
    };
  } catch (err) {
    if (err.status === 404) {
      return { data: null, related: [], source: 'live' };
    }
    const found = DEMO_INTERNSHIPS.find(
      (i) => i.slug === slugOrId || i._id === slugOrId
    );
    const related = found
      ? DEMO_INTERNSHIPS.filter((i) => i._id !== found._id && i.isPublished).slice(0, 3)
      : [];
    return {
      data: found || null,
      related,
      source: 'demo',
    };
  }
}

export async function verifyCertificate(certificateNumber) {
  const normalized = certificateNumber.trim().toUpperCase();
  try {
    const res = await api.get(`/certificates/verify/${encodeURIComponent(normalized)}`);
    return {
      ...res.data,
      source: 'live',
    };
  } catch (err) {
    if (err.status === 404) {
      return {
        found: false,
        status: 'Invalid',
        message: 'No certificate record matches this ID. Please double-check the format (e.g., INTQ-2026-000001).',
        source: 'live',
      };
    }
    const record = DEMO_CERTIFICATES[normalized];
    if (!record) {
      return {
        found: false,
        status: 'Invalid',
        message: 'Certificate not found in demo registry. Try INTQ-2026-000001 (Valid) or INTQ-2026-000099 (Revoked).',
        source: 'demo',
      };
    }
    return {
      found: true,
      status: record.status,
      certificate: record,
      source: 'demo',
    };
  }
}

export async function submitContactMessage(payload) {
  try {
    const res = await api.post('/contact', payload);
    return {
      ok: true,
      message: res.data.message || 'Your message has been received. Our support team will respond shortly.',
      source: 'live',
    };
  } catch (err) {
    if (err.status >= 400 && err.status < 500) {
      throw new Error(err.userMessage);
    }
    return {
      ok: true,
      message: 'Message validated and recorded in Demo Preview Mode. Connect the live Express backend to persist and email inquiries.',
      source: 'demo',
    };
  }
}
