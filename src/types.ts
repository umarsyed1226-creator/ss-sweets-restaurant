export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  video?: string;
  gallery?: { type: 'image' | 'video'; url: string }[];
  isPopular?: boolean;
  isBestSeller?: boolean;
  isVeg: boolean;
  spicyLevel?: 0 | 1 | 2 | 3; // 0 = not spicy, 3 = very spicy
  portionSize?: string;
  isAvailable?: boolean; // Dynamic availability toggle
  stockType?: 'weight' | 'pieces';
  availableStock?: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
  selectedWeight?: string;
  pricePerUnit?: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  customerInfo: {
    name: string;
    email: string;
    phone: string;
    address?: string;
    deliveryMethod: 'delivery' | 'pickup';
  };
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'card' | 'upi' | 'cash';
  status: 'pending' | 'processing' | 'out_for_delivery' | 'completed' | 'failed';
  createdAt: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
  createdAt?: string;
}

export interface Offer {
  id: string;
  title: string;
  details: string;
  discountPercentage?: number;
  bannerImage: string;
  startDate: string;
  endDate: string;
  isEnabled: boolean;
}

