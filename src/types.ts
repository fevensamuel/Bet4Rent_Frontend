// src/types/index.ts
export type UserRole = 'customer' | 'landlord' | 'admin';

export interface User {
  id: string;
  email: string;
  display_name: string;
  phone: string;
  role: UserRole;
  fayda_fin?: string;
  id_front?: string;
  id_back?: string;
  is_profile_complete?: boolean;
  cbe_bank_account?: string;
  telebirr_phone?: string;
  cbe_birr_phone?: string;
  avatar?: string;
}

export type ListingStatus = 'pending' | 'active' | 'booked' | 'hidden';
export type PropertyCategory = 'Apartment' | 'House' | 'Villa' | 'Studio' | 'All';

export interface Listing {
  id: string;
  title: string;
  description: string;
  price_per_month: number;
  city: string;
  address: string;
  google_maps_link?: string;
  bedrooms: number;
  bathrooms: number;
  kitchen: number;
  living_room: number;
  image_url: string;
  landlord: {
    id: string;
    display_name: string;
    phone: string;
  };
  is_featured?: boolean;
  featured_until?: string;
  is_verified?: boolean;
  status: ListingStatus;
  category: Exclude<PropertyCategory, 'All'>;
  images?: { url: string; room_type: string }[];
}

export interface Booking {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_image: string;
  listing_address?: string;
  google_maps_link?: string;
  start_date: string;
  end_date: string;
  rent_amount: number;
  commission_amount: number;
  total_amount: number;
  status: 'pending' | 'paid' | 'failed' | 'completed';
  tx_ref: string;
  created_at: string;
  months?: number;
  landlord_id?: string;
}

export interface Filters {
  search: string;
  city: string;
  min_price: string;
  max_price: string;
  bedrooms: number | null;
  category: PropertyCategory;
  transaction_type?: 'All' | 'Rent';
  daily_budget?: string;
  show_only_available?: boolean;
}

export type RefundStatus = 'pending' | 'approved' | 'denied' | 'completed';

export interface RefundRequest {
  id: string;
  item_id: string;
  item_type: 'booking'; // only booking now
  listing_title: string;
  listing_image?: string;
  customer_id: string;
  customer_name: string;
  landlord_id: string;
  landlord_name: string;
  refund_amount: number;
  description: string;
  misleading_photos: string[];
  reality_photos: string[];
  status: RefundStatus;
  created_at: string;
}