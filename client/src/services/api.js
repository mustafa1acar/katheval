const API_BASE = '/api';

export async function fetchCandidates(search = '', status = 'All', profession = 'All') {
  const query = new URLSearchParams({ search, status, profession }).toString();
  const res = await fetch(`${API_BASE}/candidates?${query}`);
  return res.json();
}

export async function fetchCandidateById(id) {
  const res = await fetch(`${API_BASE}/candidates/${id}`);
  return res.json();
}

export async function createCandidate(data) {
  const res = await fetch(`${API_BASE}/candidates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function candidateSignup(data) {
  const res = await fetch(`${API_BASE}/candidates/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function candidateLogin(data) {
  const res = await fetch(`${API_BASE}/candidates/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function fetchCandidateMe(token) {
  const res = await fetch(`${API_BASE}/candidates/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
}

export async function updateCandidateStatus(id, status) {
  const res = await fetch(`${API_BASE}/candidates/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  return res.json();
}

export async function fetchEmployerRequests() {
  const res = await fetch(`${API_BASE}/requests`);
  return res.json();
}

export async function createEmployerRequest(data) {
  const res = await fetch(`${API_BASE}/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function updateRequestStatus(id, status) {
  const res = await fetch(`${API_BASE}/requests/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  return res.json();
}

export async function fetchJobs(category = 'All', search = '', includeAll = false) {
  const params = { category, search };
  if (includeAll) params.include_all = 'true';
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/jobs?${query}`);
  return res.json();
}

export async function createJob(data) {
  const res = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function updateJob(id, data) {
  const res = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function updateJobStatus(id, is_active) {
  const res = await fetch(`${API_BASE}/jobs/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ is_active })
  });
  return res.json();
}

export async function deleteJob(id) {
  const res = await fetch(`${API_BASE}/jobs/${id}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function publishRequestAsJob(id) {
  const res = await fetch(`${API_BASE}/requests/${id}/publish`, {
    method: 'POST'
  });
  return res.json();
}

export async function fetchAdminStatus() {
  const res = await fetch(`${API_BASE}/admin/status`);
  return res.json();
}

export async function adminLogin(identifier, password) {
  // Support both (identifier, password) and single object ({ identifier, password })
  const payload = typeof identifier === 'object' ? identifier : { identifier, password };
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

// ─── Site Content CMS (Landing Page Editor) ───────────────────
export async function fetchSiteContent() {
  const res = await fetch(`${API_BASE}/content`);
  return res.json();
}

export async function updateSiteContent(content) {
  const res = await fetch(`${API_BASE}/content`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });
  return res.json();
}

export async function resetSiteContent() {
  const res = await fetch(`${API_BASE}/content/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  return res.json();
}

export async function uploadContentImage(fileData, fileName) {
  const res = await fetch(`${API_BASE}/content/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileData, fileName })
  });
  return res.json();
}


