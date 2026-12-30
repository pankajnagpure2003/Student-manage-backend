import { apiRequest, buildQuery } from './client';

// 1. Authentication API
export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getProfile: () => apiRequest('/auth/profile'),
};

// 2. Dashboard API
export const dashboardApi = {
  getStats: (date) => apiRequest(`/dashboard${buildQuery({ date })}`),
};

// 3. Students API (with search, filtering & pagination)
export const studentApi = {
  getAll: (params) => apiRequest(`/students${buildQuery(params)}`),
  getById: (id) => apiRequest(`/students/${id}`),
  create: (payload) => apiRequest('/students', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/students/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/students/${id}`, { method: 'DELETE' }),
};

// 4. Teachers API
export const teacherApi = {
  getAll: (params) => apiRequest(`/teachers${buildQuery(params)}`),
  getById: (id) => apiRequest(`/teachers/${id}`),
  create: (payload) => apiRequest('/teachers', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/teachers/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/teachers/${id}`, { method: 'DELETE' }),
};

// 5. Courses API
export const courseApi = {
  getAll: (params) => apiRequest(`/courses${buildQuery(params)}`),
  getById: (id) => apiRequest(`/courses/${id}`),
  create: (payload) => apiRequest('/courses', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/courses/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/courses/${id}`, { method: 'DELETE' }),
};

// 6. Attendance API
export const attendanceApi = {
  getAll: (params) => apiRequest(`/attendance${buildQuery(params)}`),
  mark: (payload) => apiRequest('/attendance', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/attendance/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/attendance/${id}`, { method: 'DELETE' }),
};
