function apiUrl(path) {
  const base = window.API_BASE || '';
  return `${base}${path}`;
}

async function request(path, options = {}) {
  const res = await fetch(apiUrl(path), {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return null;
}

async function getStudents() {
  return request('/api/students');
}

async function createStudent({ name, email, group }) {
  return request('/api/students', { method: 'POST', body: JSON.stringify({ name, email, group }) });
}

async function updateStudent(id, { name, email, group }) {
  return request(`/api/students/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ name, email, group }) });
}

async function deleteStudent(id) {
  return request(`/api/students/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

async function getAttendance() {
  return request('/api/attendance');
}

async function createAttendance({ date, studentId, status }) {
  // Ensure date is in YYYY-MM-DD format for the API
  const dateStr = typeof date === 'string' ? date : date.toISOString().slice(0, 10);
  return request('/api/attendance', { method: 'POST', body: JSON.stringify({ date: dateStr, studentId, status }) });
}

async function getGrades() {
  return request('/api/grades');
}

async function createGrade({ studentId, subject, exam, score }) {
  return request('/api/grades', { method: 'POST', body: JSON.stringify({ studentId, subject, exam, score: Number(score) }) });
}

// Expose as a global for non-module frontend (`app.js`) to call
window.api = {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getAttendance,
  createAttendance,
  getGrades,
  createGrade,
};

