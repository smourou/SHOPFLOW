export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  promoPrice?: number;
  hasPromo: boolean;
  discountPercent: number;
  stock: number;
  active: boolean;
  averageRating: number;
  reviewCount: number;
  salesCount: number;
  images: string[];
  categories: Category[];
  variants: ProductVariant[];
  seller?: SellerProfile;
  createdAt: string;
}

export interface ProductVariant {
  id: number;
  attribute: string;
  value: string;
  additionalStock: number;
  priceDelta: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  parentId?: number;
  children?: Category[];
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productImage?: string;
  variantId?: number;
  variantAttribute?: string;
  variantValue?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  availableStock: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
  appliedCouponCode?: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  itemCount: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  shippingStreet: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  couponCode?: string;
  createdAt: string;
  items: OrderItem[];
  customerEmail?: string;
  customerName?: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productImage?: string;
  variantId?: number;
  variantAttribute?: string;
  variantValue?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export type OrderStatus =
  | 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED'
  | 'CANCELLED' | 'REFUNDED';

export interface Review {
  id: number;
  productId: number;
  productName: string;
  customerId: number;
  customerName: string;
  rating: number;
  comment?: string;
  createdAt: string;
  approved: boolean;
}

export interface SellerProfile {
  id: number;
  shopName: string;
  description?: string;
  logo?: string;
  averageRating: number;
  sellerEmail: string;
  sellerFirstName: string;
  sellerLastName: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
