// src/services/mockApi.ts
// ============================================================
// MOCK DATA
// ============================================================
const mockListings = [
  {
    id: '1',
    title: 'Modern Sunset Apartment',
    description: 'Luxury apartment in Bole with stunning views',
    price_per_month: 25000,
    sale_price: null,
    city: 'Bole',
    address: 'Bole, Addis Ababa',
    bedrooms: 3,
    bathrooms: 2,
    kitchen: 1,
    living_room: 1,
    category: 'Apartment',
    is_featured: true,
    is_verified: true,
    is_sold: false,
    image_url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
    landlord: {
      id: '1',
      display_name: 'Dawit Yohannes',
      email: 'dawit@example.com',
      phone: '+251 911 234 567',
      role: 'landlord',
      is_profile_complete: true,
    },
  },
  {
    id: '2',
    title: 'Cozy Studio in Kazanchis',
    description: 'Modern studio near the business district',
    price_per_month: 12000,
    sale_price: null,
    city: 'Kazanchis',
    address: 'Kazanchis, Addis Ababa',
    bedrooms: 1,
    bathrooms: 1,
    kitchen: 1,
    living_room: 1,
    category: 'Studio',
    is_featured: false,
    is_verified: true,
    is_sold: false,
    image_url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    landlord: {
      id: '2',
      display_name: 'Helina Yoseph',
      email: 'helina@example.com',
      phone: '+251 922 345 678',
      role: 'landlord',
      is_profile_complete: true,
    },
  },
  {
    id: '3',
    title: 'Villa in CMC',
    description: 'Spacious villa with garden in CMC area',
    price_per_month: 80000,
    sale_price: 12000000,
    city: 'CMC',
    address: 'CMC, Addis Ababa',
    bedrooms: 5,
    bathrooms: 4,
    kitchen: 2,
    living_room: 2,
    category: 'Villa',
    is_featured: true,
    is_verified: true,
    is_sold: false,
    image_url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80',
    landlord: {
      id: '1',
      display_name: 'Dawit Yohannes',
      email: 'dawit@example.com',
      phone: '+251 911 234 567',
      role: 'landlord',
      is_profile_complete: true,
    },
  },
];

const mockBookings = [
  {
    id: 'b1',
    listing_title: 'Modern Sunset Apartment',
    tx_ref: 'TX-123456',
    listing_address: 'Bole, Addis Ababa',
    status: 'paid',
    start_date: '2026-07-01T00:00:00Z',
    end_date: '2026-12-01T00:00:00Z',
    months: 6,
    total_amount: 150000,
    google_maps_link: 'https://maps.google.com/?q=Bole',
    created_at: new Date().toISOString(),
    landlord_id: '1',
    listing_image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=200&q=80',
  },
];

const mockRefunds = [];

const mockUser = {
  id: '1',
  email: 'customer@gmail.com',
  display_name: 'Salem Kebede',
  phone: '+251 922 345 678',
  role: 'customer',
  fayda_fin: '123456789012',
  cbe_bank_account: 'CBE-1000-12345',
  telebirr_phone: '+251 912 345 678',
  cbe_birr_phone: '+251 912 345 678',
  id_front: null,
  id_back: null,
  avatar: null,
  is_profile_complete: true,
};

// ============================================================
// MOCK API METHODS
// ============================================================
export const mockApi = {
  // Auth
  register: async (payload: any) => {
    console.log('[Mock] Register:', payload);
    return {
      user: { ...mockUser, email: payload.email, display_name: payload.display_name },
      access: 'mock_access_token',
      refresh: 'mock_refresh_token',
    };
  },
  login: async (payload: { email: string; password: string }) => {
    console.log('[Mock] Login:', payload);
    if (payload.email && payload.password) {
      return {
        user: mockUser,
        access: 'mock_access_token',
        refresh: 'mock_refresh_token',
      };
    }
    throw new Error('Invalid credentials');
  },
  getMe: async () => {
    console.log('[Mock] getMe');
    return mockUser;
  },
  updateProfile: async (payload: any) => {
    console.log('[Mock] updateProfile:', payload);
    return { ...mockUser, ...payload };
  },

  // Listings
 getListings: async (params?: any) => {
  let filtered = [...mockListings];
  if (params?.search) {
    filtered = filtered.filter(l => l.title.toLowerCase().includes(params.search.toLowerCase()));
  }
  if (params?.category && params.category !== 'All') {
    filtered = filtered.filter(l => l.category === params.category);
  }
  if (params?.min_price) {
    filtered = filtered.filter(l => l.price_per_month >= Number(params.min_price));
  }
  if (params?.max_price) {
    filtered = filtered.filter(l => l.price_per_month <= Number(params.max_price));
  }
  if (params?.bedrooms) {
    filtered = filtered.filter(l => l.bedrooms === Number(params.bedrooms));
  }
  return filtered;
},
  getListingDetail: async (id: string) => {
    console.log('[Mock] getListingDetail:', id);
    return mockListings.find(l => l.id === id);
  },
  createListing: async (formData: FormData) => {
    console.log('[Mock] createListing:', formData);
    return { id: 'new123', title: 'Mock Listing' };
  },

  // Bookings
  createBooking: async (payload: any) => {
    console.log('[Mock] createBooking:', payload);
    return { id: 'b2', ...payload };
  },
  getMyBookings: async () => {
    console.log('[Mock] getMyBookings');
    return mockBookings;
  },

  // Purchases
  createPurchase: async (payload: any) => {
    console.log('[Mock] createPurchase:', payload);
    return { id: 'p1', ...payload };
  },
  getMyPurchases: async () => {
    console.log('[Mock] getMyPurchases');
    return [];
  },

  // Payments
  initiatePayment: async (payload: any) => {
    console.log('[Mock] initiatePayment:', payload);
    return { checkout_url: 'https://mock.checkout.com', tx_ref: 'tx_mock' };
  },
  verifyPayment: async (tx_ref: string) => {
    console.log('[Mock] verifyPayment:', tx_ref);
    return { status: 'success' };
  },

  // Featured
  initiateFeatured: async (payload: { listing_ids: string[] }) => {
    console.log('[Mock] initiateFeatured:', payload);
    return { checkout_url: 'https://mock.featured.com', tx_ref: 'featured_mock' };
  },

  // Refunds
  requestRefund: async (formData: FormData) => {
    console.log('[Mock] requestRefund:', formData);
    return { id: 'r1', status: 'pending' };
  },
  getMyRefunds: async () => {
    console.log('[Mock] getMyRefunds');
    return mockRefunds;
  },
  updateRefundStatus: async (refundId: string, status: string) => {
    console.log('[Mock] updateRefundStatus:', refundId, status);
    return { success: true };
  },

  // ID Documents
  uploadIDDocument: async (formData: FormData) => {
    console.log('[Mock] uploadIDDocument:', formData);
    return { id_front: 'mock_front_url', id_back: 'mock_back_url' };
  },

  // Avatar
  uploadAvatar: async (formData: FormData) => {
    console.log('[Mock] uploadAvatar:', formData);
    return { avatar: 'mock_avatar_url' };
  },

  // Landlord transactions
  getLandlordTransactions: async () => {
    console.log('[Mock] getLandlordTransactions');
    return [];
  },
};