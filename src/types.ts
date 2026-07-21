export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  options: {
    formats: Array<{ name: string; multiplier: number }>;
    papers: Array<{ name: string; multiplier: number; description: string }>;
    colors: Array<{ name: string; multiplier: number; code: string }>;
    finishings: Array<{ name: string; priceAdd: number; description: string }>;
    quantities: Array<{ count: number; discountFactor: number }>;
  };
}

export interface OrderItem {
  productId: string;
  productName: string;
  format: string;
  paper: string;
  color: string;
  finishings: string[];
  quantity: number;
  calculatedPrice: number;
  deliveryType: 'pickup' | 'delivery' | 'express';
  deliveryPrice: number;
  artworkType: 'user_upload' | 'needs_design';
  artworkFile?: { name: string; size: string; previewUrl?: string };
  artworkText?: string;
  deliveryDays: number;
  logoText?: string;
  logoSubtext?: string;
  logoColor?: string;
  logoIconName?: string;
  logoStyle?: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'pending_payment' | 'preparing_artwork' | 'in_production' | 'ready_for_pickup' | 'shipped' | 'completed';
  createdAt: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  paymentMethod: 'pix' | 'credit_card';
  paymentStatus: 'pending' | 'paid';
  deliveryAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

export interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  // If the AI wants to pre-populate or suggest a specific print specification
  configSuggestion?: {
    productId: string;
    format: string;
    paper: string;
    color: string;
    finishings: string[];
    quantity: number;
    artworkText?: string;
  };
}

export interface BrandIdentity {
  brandName: string;
  tagline: string;
  logoType: 'default' | 'uploaded' | 'ai_generated';
  logoSvg?: string;
  logoUrl?: string;
  primaryColor: string;
}

