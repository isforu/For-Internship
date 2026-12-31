import { api } from './api';

export async function fetchAdminDashboard() {
  const res = await api.get('/admin/dashboard');
  return res.data;
}

export async function fetchAdminAnalytics(days = 90) {
  const res = await api.get('/admin/analytics', { params: { days } });
  return res.data;
}

export async function fetchAdminStudents(page = 1, limit = 50) {
  const res = await api.get('/admin/students', { params: { page, limit } });
  return res.data;
}

export async function toggleStudentStatusApi(id, isActive) {
  const res = await api.patch(`/admin/students/${id}/status`, { isActive });
  return res.data;
}

export async function fetchAdminApplications(params = {}) {
  const res = await api.get('/admin/applications', { params });
  return res.data.data || [];
}

export async function fetchAdminInternships() {
  const res = await api.get('/admin/internships');
  return res.data.data || [];
}

export async function createInternshipApi(payload) {
  const res = await api.post('/admin/internships', payload);
  return res.data;
}

export async function updateInternshipApi(id, payload) {
  const res = await api.put(`/admin/internships/${id}`, payload);
  return res.data;
}

export async function deleteInternshipApi(id) {
  const res = await api.delete(`/admin/internships/${id}`);
  return res.data;
}

export async function fetchAdminTasks(internshipId = '') {
  const params = internshipId ? { internshipId } : {};
  const res = await api.get('/admin/tasks', { params });
  return res.data.data || [];
}

export async function createTaskApi(payload) {
  const res = await api.post('/admin/tasks', payload);
  return res.data;
}

export async function updateTaskApi(id, payload) {
  const res = await api.put(`/admin/tasks/${id}`, payload);
  return res.data;
}

export async function deleteTaskApi(id) {
  const res = await api.delete(`/admin/tasks/${id}`);
  return res.data;
}

export async function fetchAdminSubmissions(params = {}) {
  const res = await api.get('/admin/submissions', { params });
  return res.data;
}

export async function reviewSubmissionApi(id, payload) {
  const res = await api.post(`/admin/submissions/${id}/review`, payload);
  return res.data;
}

export async function fetchAdminPayments(status = 'All') {
  const params = status && status !== 'All' ? { status } : {};
  const res = await api.get('/admin/payments', { params });
  return res.data.data || [];
}

export async function refundPaymentApi(id, reason) {
  const res = await api.post(`/admin/payments/${id}/refund`, { reason });
  return res.data;
}

export async function fetchAdminCertificates() {
  const res = await api.get('/admin/certificates');
  return res.data.data || [];
}

export async function approveCertificateApi(applicationId, body = {}) {
  const res = await api.post(`/admin/certificates/${applicationId}/approve`, body);
  return res.data;
}

export async function revokeCertificateApi(certId, reason) {
  const res = await api.post(`/admin/certificates/${certId}/revoke`, { reason });
  return res.data;
}

export async function fetchAuditLogs(limit = 100) {
  const res = await api.get('/admin/audit-logs', { params: { limit } });
  return res.data.data || [];
}

export async function fetchContactMessages() {
  const res = await api.get('/admin/contact-messages');
  return res.data.data || [];
}
