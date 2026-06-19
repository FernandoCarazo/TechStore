export interface User {
  userId: number;
  fullName: string;
  email: string;
  isAdmin: boolean;
  profileImageUrl?: string;
  creditCardInfo?: string;
  shippingAddress?: string;
}

export interface Product {
  productId: number;
  name: string;
  category: string;
  imageUrl: string;
  brand: string;
  stock: number;
  price: number;
  isActive: boolean;
  reviews?: Review[];
}

export interface Review {
  reviewId: number;
  userId: number;
  productId: number;
  comment: string;
  rating: number;
  createdAt: string;
  user?: User;
}

export interface Cart {
  cartId: number;
  userId: number;
  cartDetails: CartDetail[];
}

export interface CartDetail {
  cartDetailId: number;
  cartId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  product?: Product;
}

export interface Order {
  orderId: number;
  userId: number;
  couponId?: number;
  orderDate: string;
  totalAmount: number;
  status: string;
  orderDetails: OrderDetail[];
}

export interface OrderDetail {
  orderDetailId: number;
  orderId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  product?: Product;
}

export interface Coupon {
  couponId: number;
  code: string;
  discountPercentage: number;
  createdAt: string;
  isActive: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}
