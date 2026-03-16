// API utility functions for Quantum Mastery Capstone

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

// Helper function to get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

// Statevector computation
export async function computeState(gates) {
  const res = await fetch(`${API_BASE}/api/statevector`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gates })
  });
  if (!res.ok) {
    throw new Error(`Failed to compute state: ${res.statusText}`);
  }
  return res.json();
}

// Save state to Supabase
export async function saveState(payload) {
  const res = await fetch(`${API_BASE}/api/save_state`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(`Failed to save state: ${res.statusText}`);
  }
  return res.json();
}

// Load saved states from Supabase
export async function loadStates() {
  const res = await fetch(`${API_BASE}/api/load_states`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error(`Failed to load states: ${res.statusText}`);
  }
  return res.json();
}

// Run simulation
export async function runSimulation(payload) {
  const res = await fetch(`${API_BASE}/simulate/run`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(`Failed to run simulation: ${res.statusText}`);
  }
  return res.json();
}

// Projects API
export async function createProject(title, description) {
  const res = await fetch(`${API_BASE}/projects/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, description })
  });
  if (!res.ok) {
    throw new Error(`Failed to create project: ${res.statusText}`);
  }
  return res.json();
}

export async function listProjects() {
  const res = await fetch(`${API_BASE}/projects/list`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error(`Failed to list projects: ${res.statusText}`);
  }
  return res.json();
}

// Results API
export async function saveResult(projectId, result) {
  const res = await fetch(`${API_BASE}/results/save`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ project_id: projectId, result })
  });
  if (!res.ok) {
    throw new Error(`Failed to save result: ${res.statusText}`);
  }
  return res.json();
}

export async function getResultsByProject(projectId) {
  const res = await fetch(`${API_BASE}/results/by_project/${projectId}`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!res.ok) {
    throw new Error(`Failed to get results: ${res.statusText}`);
  }
  return res.json();
}

// Auth API
export async function signup(email, password) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    throw new Error(`Signup failed: ${res.statusText}`);
  }
  return res.json();
}

export async function login(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    throw new Error(`Login failed: ${res.statusText}`);
  }
  return res.json();
}
