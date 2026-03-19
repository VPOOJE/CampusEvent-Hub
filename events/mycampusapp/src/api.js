const BASE = 'http://localhost:8080/api';

const h = () => ({ 'Content-Type': 'application/json' });

export const api = {
  // Auth
  login: (email, password) => fetch(`${BASE}/auth/login`, { method: 'POST', headers: h(), body: JSON.stringify({ email, password }) }).then(r => r.json()),
  register: (data) => fetch(`${BASE}/auth/register`, { method: 'POST', headers: h(), body: JSON.stringify(data) }).then(r => r.json()),

  // Events
  getEvents: () => fetch(`${BASE}/events`).then(r => r.json()),
  getEvent: (id) => fetch(`${BASE}/events/${id}`).then(r => r.json()),
  createEvent: (data) => fetch(`${BASE}/events`, { method: 'POST', headers: h(), body: JSON.stringify(data) }).then(r => r.json()),
  deleteEvent: (id) => fetch(`${BASE}/events/${id}`, { method: 'DELETE' }).then(r => r.json()),

  // Registrations
  getRegistrations: () => fetch(`${BASE}/registrations`).then(r => r.json()),
  createRegistration: (formData) => fetch(`${BASE}/registrations`, { method: 'POST', body: formData }).then(r => r.json()),
  toggleCheckIn: (id) => fetch(`${BASE}/registrations/${id}/checkin`, { method: 'PUT' }).then(r => r.json()),
  toggleCertificate: (id) => fetch(`${BASE}/registrations/${id}/certificate`, { method: 'PUT' }).then(r => r.json()),
  deleteRegistration: (id) => fetch(`${BASE}/registrations/${id}`, { method: 'DELETE' }).then(r => r.json()),
  checkRegistration: (userId, eventId) => fetch(`${BASE}/registrations/check?userId=${userId}&eventId=${eventId}`).then(r => r.json()),

  // Feedback
  getFeedback: (eventId) => fetch(`${BASE}/feedback${eventId ? '?eventId=' + eventId : ''}`).then(r => r.json()),
  submitFeedback: (data) => fetch(`${BASE}/feedback`, { method: 'POST', headers: h(), body: JSON.stringify(data) }).then(r => r.json()),

  // Forum
  getForumPosts: (eventId) => fetch(`${BASE}/forum${eventId ? '?eventId=' + eventId : ''}`).then(r => r.json()),
  createPost: (data) => fetch(`${BASE}/forum`, { method: 'POST', headers: h(), body: JSON.stringify(data) }).then(r => r.json()),
  replyPost: (id, data) => fetch(`${BASE}/forum/${id}/reply`, { method: 'POST', headers: h(), body: JSON.stringify(data) }).then(r => r.json()),

  // Stats - from Spring Boot
  getStats: () => fetch(`${BASE}/stats`).then(r => r.json()),

  // Halls
  getHalls: () => fetch(`${BASE}/halls`).then(r => r.json()),
};

// PHP endpoints - for export and certificate
export const phpApi = {
  getStats: () => fetch('http://localhost/campus-php/get_stats.php').then(r => r.json()),
  getRegistrations: () => fetch('http://localhost/campus-php/get_registrations.php').then(r => r.json()),
  exportCSV: () => window.open('http://localhost/campus-php/export_registrations.php'),
  getCertificate: (regId, memberIndex) => fetch(`http://localhost/campus-php/generate_certificate.php?regId=${regId}&memberIndex=${memberIndex}`).then(r => r.json()),
  verifyPayment: (id, action) => fetch(`${BASE}/registrations/${id}/verify`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action })
}).then(r => r.json()),
};
