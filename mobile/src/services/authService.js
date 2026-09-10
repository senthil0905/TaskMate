// ─────────────────────────────────────────────────────────
// Auth Service — wraps all /api/auth endpoints
// ─────────────────────────────────────────────────────────
// NOTE: The AuthContext handles login/register/logout directly.
// This service exists as a standalone utility if needed outside context.

import API from '../config/api';

export const authService = {
  login: (email, password) =>
    API.post('/auth/login', { email, password }).then((r) => r.data),

  register: (name, email, password) =>
    API.post('/auth/register', { name, email, password }).then((r) => r.data),

  testConnection: () =>
    API.get('/auth/test').then((r) => r.data),
};
