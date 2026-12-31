import { api } from './api';

// --- Auth ---
export async function loginApi(payload) {
  const res = await api.post('/auth/login', payload);
  return res.data;
}

export async function registerApi(payload) {
  const res = await api.post('/auth/register', payload);
  return res.data;
}

export async function forgotPasswordApi(payload) {
  const res = await api.post('/auth/forgot-password', payload);
  return res.data;
}

export async function resetPasswordApi(payload) {
  const res = await api.post('/auth/reset-password', payload);
  return res.data;
}

export async function verifyEmailApi(token) {
  const res = await api.post('/auth/verify-email', { token });
  return res.data;
}

export async function updateProfileApi(payload) {
  const res = await api.patch('/auth/profile', payload);
  return res.data;
}

// --- Student Enrollment & Dashboard ---
export async function applyInternshipApi(internshipId, termsAccepted = true) {
  const res = await api.post(`/internships/${internshipId}/apply`, { termsAccepted });
  return res.data;
}

export async function fetchStudentDashboard() {
  const res = await api.get('/student/dashboard');
  return res.data;
}

export async function fetchStudentInternships() {
  const res = await api.get('/student/internships');
  return res.data.data || [];
}

export async function fetchStudentTasks() {
  const res = await api.get('/student/tasks');
  return res.data.data || [];
}

export async function fetchTaskDetail(taskId) {
  const res = await api.get(`/tasks/${taskId}`);
  return res.data.data;
}

// --- Submissions ---
export async function submitProjectApi({
  internshipId,
  taskId,
  githubUrl,
  liveUrl,
  description,
  technologies,
  files = [],
}) {
  if (files && files.length > 0) {
    const formData = new FormData();
    formData.append('internshipId', internshipId);
    formData.append('taskId', taskId);
    formData.append('githubUrl', githubUrl);
    formData.append('liveUrl', liveUrl);
    formData.append('description', description);
    formData.append('technologies', Array.isArray(technologies) ? technologies.join(', ') : technologies);
    Array.from(files).forEach((f) => formData.append('attachments', f));
    const res = await api.post('/submissions', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  }

  const res = await api.post('/submissions', {
    internshipId,
    taskId,
    githubUrl,
    liveUrl,
    description,
    technologies,
  });
  return res.data;
}

export async function fetchStudentSubmissions() {
  const res = await api.get('/student/submissions');
  return res.data.data || [];
}

// --- Payments ---
export async function fetchStudentPayments() {
  const res = await api.get('/student/payments');
  return res.data.data || [];
}

export async function createPaymentOrderApi(internshipId) {
  const res = await api.post('/payments/create-order', { internshipId });
  return res.data;
}

export async function verifyPaymentApi(payload) {
  const res = await api.post('/payments/verify', payload);
  return res.data;
}

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// --- Certificates ---
export async function fetchStudentCertificates() {
  const res = await api.get('/student/certificates');
  return res.data.data || [];
}

export async function fetchCertificateEligibilityApi(internshipId) {
  const res = await api.get(`/student/certificates/eligibility/${internshipId}`);
  return res.data;
}

export async function downloadCertificatePdfApi(certId, certificateNumber) {
  try {
    const res = await api.get(`/certificates/${certId}/download`, {
      responseType: 'blob',
    });
    const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', `${certificateNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    if (err?.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const json = JSON.parse(text);
        if (json?.message) {
          throw new Error(json.message);
        }
      } catch (parseErr) {
        if (parseErr.message && !parseErr.message.startsWith('Unexpected')) {
          throw parseErr;
        }
      }
    }
    throw err;
  }
}

// --- Notifications ---
export async function fetchNotificationsApi() {
  const res = await api.get('/notifications');
  return res.data;
}

export async function markNotificationReadApi(id) {
  const res = await api.patch(`/notifications/${id}/read`);
  return res.data;
}

export async function markAllNotificationsReadApi() {
  const res = await api.patch('/notifications/read-all');
  return res.data;
}
