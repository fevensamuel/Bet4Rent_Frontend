// src/services/api.ts
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// 🔁 Change to your current LAN IP
const DEFAULT_BASE_URL = 'http://192.168.1.3:8000/api/v1';

const apiClient = axios.create({
  baseURL: DEFAULT_BASE_URL,
  timeout: 10000,
});

// ✅ Attach token to every request
apiClient.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Auto-refresh token on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await SecureStore.getItemAsync('refresh_token');
        if (refreshToken) {
          const { data } = await axios.post(`${DEFAULT_BASE_URL}/auth/refresh/`, {
            refresh: refreshToken,
          });
          await SecureStore.setItemAsync('access_token', data.access);
          originalRequest.headers.Authorization = `Bearer ${data.access}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed – logout
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
      }
    }
    return Promise.reject(error);
  }
);

export const api = {
  // ---- Auth ----
  register: async (payload: any) => {
    const { data } = await apiClient.post('/auth/register/', payload);
    return data;
  },
  login: async (credentials: { email: string; password: string }) => {
    const { data } = await apiClient.post('/auth/login/', credentials);
    return data;
  },
  getMe: async () => {
    const { data } = await apiClient.get('/auth/me/');
    return data;
  },
  updateProfile: async (payload: any) => {
    const { data } = await apiClient.put('/auth/me/', payload);
    return data;
  },
  uploadAvatar: async (formData: FormData) => {
    const { data } = await apiClient.put('/auth/avatar/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  uploadIDDocument: async (formData: FormData) => {
    const { data } = await apiClient.put('/auth/id-document/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  // ---- Listings ----
  getListings: async (params?: any) => {
    const { data } = await apiClient.get('/listings/', { params });
    return data;
  },
  createListing: async (formData: FormData) => {
    const { data } = await apiClient.post('/listings/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  // ---- Bookings ----
  createBooking: async (payload: any) => {
    const { data } = await apiClient.post('/bookings/', payload);
    return data;
  },
  getMyBookings: async () => {
    const { data } = await apiClient.get('/bookings/my/');
    return data;
  },
  cancelBooking: async (bookingId: string) => {
    const { data } = await apiClient.post(`/bookings/${bookingId}/cancel/`);
    return data;
  },

  // ---- Payments ----
  initiatePayment: async (payload: { booking_id: string }) => {
    const { data } = await apiClient.post('/payments/initiate/', payload);
    return data;
  },
  verifyPayment: async (tx_ref: string) => {
    const { data } = await apiClient.get(`/payments/verify/${tx_ref}/`);
    return data;
  },

  // ---- Refunds ----
  requestRefund: async (formData: FormData) => {
    const { data } = await apiClient.post('/refunds/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getMyRefunds: async () => {
    const { data } = await apiClient.get('/refunds/my/');
    return data;
  },
  updateRefundStatus: async (refundId: string, status: string) => {
    const { data } = await apiClient.patch(`/refunds/${refundId}/`, { status });
    return data;
  },

  // ---- Featured ----
  initiateFeatured: async (payload: { listing_ids: string[] }) => {
    const { data } = await apiClient.post('/featured/initiate/', payload);
    return data;
  },
};

export default api;