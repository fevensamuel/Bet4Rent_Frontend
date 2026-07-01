// src/services/api.ts
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { mockApi } from './mockApi';

// ============================================================
// 🔧 TOGGLE MOCK MODE
// Set to true to use mock data (no backend needed)
// Set to false to use real backend
// ============================================================
const USE_MOCK = false;

// ============================================================
// REAL API IMPLEMENTATION
// ============================================================
const DEFAULT_BASE_URL = 'http://192.168.1.5:8000/api/v1';

const apiClient = axios.create({
  baseURL: DEFAULT_BASE_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const realApi = {
  // Auth
  register: async (payload: any) => {
    const { data } = await apiClient.post('/auth/register/', payload);
    return data;
  },
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post('/auth/login/', payload);
    return data;
  },
  getMe: async () => {
    const { data } = await apiClient.get('/auth/me/');
    return data;
  },
  updateProfile: async (payload: any) => {
    const { data } = await apiClient.put('/auth/profile/', payload);
    return data;
  },

  // Listings
   getListings: async (params?: any) => {
    const { data } = await apiClient.get('/listings/', { params });
    // If the backend returns a paginated response with 'results' or 'data',
    // handle it. Otherwise assume it's an array.
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      // If there is a 'results' field (DRF pagination), use that.
      if (Array.isArray(data.results)) {
        return data.results;
      }
      // If there is a 'data' field, use that.
      if (Array.isArray(data.data)) {
        return data.data;
      }
      // Otherwise return the whole object? Better to return empty array if not array.
      return [];
    }
    return data; // if it's already an array
  },
  getListingDetail: async (id: string) => {
    const { data } = await apiClient.get(`/listings/${id}/`);
    return data;
  },
  createListing: async (formData: FormData) => {
    const { data } = await apiClient.post('/listings/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  // Bookings
  createBooking: async (payload: any) => {
    const { data } = await apiClient.post('/bookings/', payload);
    return data;
  },
  getMyBookings: async () => {
    const { data } = await apiClient.get('/bookings/my/');
    return data;
  },

  cancelBooking: async (bookingId: string): Promise<{ status: string; message: string }> => {
  const { data } = await apiClient.post(`/bookings/${bookingId}/cancel/`);
  return data;
},


  // Payments
  initiatePayment: async (payload: any) => {
    const { data } = await apiClient.post('/payments/initiate/', payload);
    return data;
  },
  verifyPayment: async (tx_ref: string) => {
    const { data } = await apiClient.get(`/payments/verify/${tx_ref}/`);
    return data;
  },

  // Featured
  initiateFeatured: async (payload: { listing_ids: string[] }) => {
    const { data } = await apiClient.post('/featured/initiate/', payload);
    return data;
  },

  // Refunds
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

  // ID Documents
  uploadIDDocument: async (formData: FormData) => {
    const { data } = await apiClient.put('/auth/id-document/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  // Avatar
  uploadAvatar: async (formData: FormData) => {
    const { data } = await apiClient.post('/auth/upload-avatar/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  // Landlord transactions
  getLandlordTransactions: async () => {
    const { data } = await apiClient.get('/transactions/');
    return data;
  },
};

// ============================================================
// EXPORT – Choose between mock or real API
// ============================================================
export const api = USE_MOCK ? mockApi : realApi;
export default api;