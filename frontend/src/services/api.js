export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const getHeaders = (contentType = 'application/json') => {
  const token = localStorage.getItem('token');
  const headers = {};
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const request = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, options);
  
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Bir hata oluştu.');
  }
  
  return response.json();
};

export const api = {
  login: async (email, password) => {
    const data = await request('/api/auth/login', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('token', data.access_token);
    const profile = await api.getMe();
    localStorage.setItem('user', JSON.stringify(profile));
    return { token: data.access_token, user: profile };
  },
  
  register: async (firstName, lastName, email, phone, password) => {
    const data = await request('/api/auth/register', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        password
      })
    });
    localStorage.setItem('token', data.access_token);
    const profile = await api.getMe();
    localStorage.setItem('user', JSON.stringify(profile));
    return { token: data.access_token, user: profile };
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  getMe: () => request('/api/auth/me', { headers: getHeaders() }),
  
  updateProfile: async (profileData) => {
    const updatedUser = await request('/api/auth/update', {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(profileData)
    });
    localStorage.setItem('user', JSON.stringify(updatedUser));
    return updatedUser;
  },
  
  forgotPassword: (email) => request('/api/auth/forgot-password', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ email })
  }),
  
  resetPassword: (token, password) => request('/api/auth/reset-password', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ token, password })
  }),

  getProducts: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.q) params.append('q', filters.q);
    if (filters.category) params.append('category', filters.category);
    if (filters.type) params.append('type', filters.type);
    if (filters.minPrice) params.append('min_price', filters.minPrice);
    if (filters.maxPrice) params.append('max_price', filters.maxPrice);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    return request(`/api/products?${params.toString()}`);
  },
  
  getCategories: () => request('/api/products/categories'),
  
  getProduct: (slug) => request(`/api/products/${slug}`, { headers: getHeaders(null) }),
  
  addReview: (productId, rating, comment) => request(`/api/products/${productId}/reviews`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ rating, comment })
  }),
  
  getReviews: (productId) => request(`/api/products/${productId}/reviews`),

  getCart: () => request('/api/cart', { headers: getHeaders() }),
  
  addToCart: (productId, quantity = 1) => request('/api/cart/add', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ product_id: productId, quantity })
  }),
  
  removeFromCart: (productId) => request(`/api/cart/remove/${productId}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  
  clearCart: () => request('/api/cart/clear', {
    method: 'DELETE',
    headers: getHeaders()
  }),

  getWishlist: () => request('/api/wishlist', { headers: getHeaders() }),
  
  toggleWishlist: (productId) => request(`/api/wishlist/toggle/${productId}`, {
    method: 'POST',
    headers: getHeaders()
  }),

  checkout: (billingAddress, couponCode = null) => request('/api/orders/checkout', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ billing_address: billingAddress, coupon_code: couponCode })
  }),
  
  callbackPayment: (orderId, status = 'success') => request(`/api/orders/payment-callback/${orderId}`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ status, transaction_id: `MOCK-TX-${Math.random().toString(36).substring(2, 10).toUpperCase()}` })
  }),
  
  getMyPurchases: () => request('/api/orders/my-purchases', { headers: getHeaders() }),
  
  getMyOrders: () => request('/api/orders/my-orders', { headers: getHeaders() }),

  getNotifications: () => request('/api/notifications', { headers: getHeaders() }),
  
  markNotificationRead: (id) => request(`/api/notifications/mark-read/${id}`, {
    method: 'POST',
    headers: getHeaders()
  }),
  
  markAllNotificationsRead: () => request('/api/notifications/mark-all-read', {
    method: 'POST',
    headers: getHeaders()
  }),

  sendMessage: (message, context = {}, history = []) => request('/api/chatbot', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ message, context, history })
  }),

  getAdminStats: () => request('/api/admin/dashboard-stats', { headers: getHeaders() }),
  
  getAdminContent: () => request('/api/admin/content', { headers: getHeaders() }),

  getPublicSiteContent: () => request('/api/admin/content/public'),

  updateAdminContent: (key, value) => request(`/api/admin/content/${key}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ content_value: value })
  }),

  bulkUpdateAdminContent: (items) => request('/api/admin/content/bulk', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ items })
  }),

  createAdminContent: (data) => request('/api/admin/content', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),

  deleteAdminContent: (key) => request(`/api/admin/content/${key}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),

  adminGetSections: () => request('/api/admin/sections', { headers: getHeaders() }),

  adminCreateSection: (data) => request('/api/admin/sections', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),

  adminUpdateSection: (id, data) => request(`/api/admin/sections/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),

  adminDeleteSection: (id) => request(`/api/admin/sections/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),

  adminSortSections: (items) => request('/api/admin/sections/sort/bulk', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(items)
  }),
  
  adminCreateProduct: (productData) => request('/api/admin/products', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(productData)
  }),
  
  adminUpdateProduct: (productId, productData) => request(`/api/admin/products/${productId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(productData)
  }),
  
  adminDeleteProduct: (productId) => request(`/api/admin/products/${productId}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  
  adminAddProductFile: (productId, fileData) => request(`/api/admin/products/${productId}/files`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(fileData)
  }),
  
  adminUpdateProductFile: (fileId, fileData) => request(`/api/admin/products/files/${fileId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(fileData)
  }),
  
  adminDeleteProductFile: (fileId) => request(`/api/admin/products/files/${fileId}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  
  adminBulkSortProductFiles: (productId, sortData) => request(`/api/admin/products/${productId}/files/sort`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(sortData)
  }),
  
  adminCreateCategory: (catData) => request('/api/admin/categories', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(catData)
  }),
  
  adminUpdateCategory: (catId, catData) => request(`/api/admin/categories/${catId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(catData)
  }),
  
  adminDeleteCategory: (catId) => request(`/api/admin/categories/${catId}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  
  adminGetCoupons: () => request('/api/admin/coupons', { headers: getHeaders() }),
  
  adminCreateCoupon: (couponData) => request('/api/admin/coupons', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(couponData)
  }),
  
  adminDeleteCoupon: (couponId) => request(`/api/admin/coupons/${couponId}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  
  adminGetOrders: () => request('/api/admin/orders', { headers: getHeaders() }),
  
  adminUpdateOrderStatus: (orderId, paymentStatus) => request(`/api/admin/orders/${orderId}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ payment_status: paymentStatus })
  }),

  getImageUrl,

  getPublicCertificates: () => request('/api/admin/certificates/public'),
  adminGetCertificates: () => request('/api/admin/certificates', { headers: getHeaders() }),
  adminCreateCertificate: (data) => request('/api/admin/certificates', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),
  adminUpdateCertificate: (id, data) => request(`/api/admin/certificates/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),
  adminDeleteCertificate: (id) => request(`/api/admin/certificates/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  adminSortCertificates: (items) => request('/api/admin/certificates/sort/bulk', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(items)
  }),

  getPublicAudioGuides: () => request('/api/admin/audio-guides/public'),
  adminGetAudioGuides: () => request('/api/admin/audio-guides', { headers: getHeaders() }),
  adminCreateAudioGuide: (data) => request('/api/admin/audio-guides', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),
  adminUpdateAudioGuide: (id, data) => request(`/api/admin/audio-guides/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  }),
  adminDeleteAudioGuide: (id) => request(`/api/admin/audio-guides/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  }),
  adminSortAudioGuides: (items) => request('/api/admin/audio-guides/sort/bulk', {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(items)
  }),

  adminUploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/admin/upload', {
      method: 'POST',
      headers: getHeaders(null),
      body: formData
    });
  }
};
