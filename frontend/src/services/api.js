const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    ).toString();
    return request(`/api/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (id) => request(`/api/products/${id}`),
  compareProducts: (product_ids) =>
    request('/api/products/compare', { method: 'POST', body: JSON.stringify({ product_ids }) }),
  getIngredients: (search = '') =>
    request(`/api/ingredients${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getProfile: (userId) => request(`/api/profile/${userId}`),
  saveProfile: (data) =>
    request('/api/profile', { method: 'POST', body: JSON.stringify(data) }),
  getDashboard: (userId) => request(`/api/dashboard/${userId}`),
  getRecommendations: (data) =>
    request('/api/recommendations', { method: 'POST', body: JSON.stringify(data) }),
  chatAdvisor: (message, user_id = 'usr_demo') =>
    request('/api/advisor/chat', { method: 'POST', body: JSON.stringify({ message, user_id }) }),
  analyzeSentiment: (reviews) =>
    request('/api/sentiment/analyze', { method: 'POST', body: JSON.stringify({ reviews }) }),
  createProduct: (data, adminKey) =>
    request('/api/products', {
      method: 'POST',
      headers: { 'X-Admin-Key': adminKey },
      body: JSON.stringify(data),
    }),
  deleteProduct: (id, adminKey) =>
    request(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Key': adminKey },
    }),
};
