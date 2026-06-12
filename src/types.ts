export interface Product {
  id: string;
  name: string;
  category: 'vegetables' | 'fruits' | 'dairy' | 'bakery' | 'pantry';
  price: number;
  unit: string;
  image: string;
  rating: number;
  farm: string;
  description: string;
  organicCert: string; // e.g., "USDA Organic", "Demeter Biodynamic", "100% Certified Organic"
  nutrients: {
    calories: number;
    fiber?: string;
    vitamin?: string;
  };
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryStep = 'placed' | 'preparing' | 'transit' | 'delivered';

export interface DeliveryState {
  status: 'idle' | 'simulating' | 'completed';
  currentStep: DeliveryStep;
  elapsedSeconds: number;
  totalDuration: number; // in seconds
  courierLocation: { x: number; y: number };
  customerLocation: { x: number; y: number; addressLabel: string };
  estimatedArrival: string;
}

export interface OrderDetails {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  createdAt: string;
  giftEarned: boolean;
}
