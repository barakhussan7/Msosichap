export type AppLanguage = 'en' | 'sw';

export type AppRoute =
  | { view: 'home' }
  | { view: 'explore'; category?: string; query?: string }
  | { view: 'restaurant'; restaurantId: string }
  | { view: 'dish'; dishId: string }
  | { view: 'cart' }
  | { view: 'checkout' }
  | { view: 'tracking'; orderId: string }
  | { view: 'account' }
  | { view: 'partner-register' }
  | { view: 'partner-dashboard' }
  | { view: 'partner-orders' }
  | { view: 'partner-menu' }
  | { view: 'partner-branding' }
  | { view: 'partner-settings' }
  | { view: 'admin'; tab?: AdminTab };

export type AdminTab =
  | 'overview'
  | 'restaurants'
  | 'customers'
  | 'orders'
  | 'categories'
  | 'promotions'
  | 'settings';

export type UserRole = 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentMethodCode =
  | 'CASH_ON_DELIVERY'
  | 'M_PESA'
  | 'AIRTEL_MONEY'
  | 'MIXX_BY_YAS'
  | 'CARD';

export type PaymentStatus =
  | 'UNPAID'
  | 'PENDING_VERIFICATION'
  | 'PAID'
  | 'FAILED'
  | 'CASH_ON_DELIVERY';

export type PriceTier = '$' | '$$' | '$$$';

export interface DishAddon {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  restaurantId: string;
  ownerId: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  price: number;
  image: string;
  imagePath?: string;
  available: boolean;
  featured: boolean;
  popular?: boolean;
  weeklyOrders: number;
  addOns: DishAddon[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder?: number;
  active: boolean;
}

export interface GlobalCategory {
  id: string;
  name: string;
  image: string;
  imagePath?: string;
  description: string;
  active: boolean;
  sortOrder?: number;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  initials: string;
  description: string;
  logo: string;
  logoPath?: string;
  logoColor: string;
  coverImage: string;
  coverImagePath?: string;
  cuisine: string;
  area: string;
  address: string;
  phone: string;
  email: string;
  openingHours: string;
  deliveryFee: number;
  minimumOrder: number;
  prepTime: string;
  prepMinutes: number;
  priceTier: PriceTier;
  menuLayout: 'grid' | 'compact';
  isOpen: boolean;
  isFeatured: boolean;
  approvalStatus: ApprovalStatus;
  commissionRate: number;
  rating: number;
  ratingCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface RestaurantPrivate {
  ownerId: string;
  businessName: string;
  payoutAccount: string;
  notifySound: boolean;
  notifySms: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  restaurantId: string;
  name: string;
  image: string;
  basePrice: number;
  selectedAddons: DishAddon[];
  specialInstructions: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  basePrice?: number;
  unitPrice: number;
  lineTotal?: number;
  addons: string[];
  specialInstructions?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  restaurantId: string;
  restaurantOwnerId: string;
  restaurantName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  commission: number;
  restaurantEarnings: number;
  total: number;
  customerDetails: {
    fullName: string;
    phone: string;
    locationInstructions?: string;
  };
  deliveryAddress: string;
  paymentMethod: PaymentMethodCode;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  rejectionReason?: string;
  notes?: string;
  estimatedReadyTime?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  customerId: string;
  restaurantId: string;
  restaurantOwnerId: string;
  amount: number;
  method: PaymentMethodCode;
  transactionReference: string;
  status: 'INITIATED' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'FAILED' | 'CASH_ON_DELIVERY';
  mode: 'SANDBOX' | 'LIVE';
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  customerId: string;
  customerName: string;
  restaurantId: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Promotion {
  id: string;
  title: string;
  badge?: string;
  description: string;
  image: string;
  imagePath?: string;
  restaurantId?: string;
  discountType: 'PERCENTAGE' | 'FIXED_TZS' | 'FREE_DELIVERY';
  discountValue: number;
  active: boolean;
  startDate: string;
  endDate: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  profileImage?: string;
  profileImagePath?: string;
  status: 'active' | 'suspended';
  selectedArea?: string;
  savedAddresses?: SavedAddress[];
  favouriteRestaurantIds?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PlatformSettings {
  platformName: string;
  currency: 'TZS';
  defaultCommission: number;
  contactEmail: string;
  contactPhone: string;
  platformLogo: string;
  platformLogoPath?: string;
  heroBannerImage?: string;
  heroBannerPath?: string;
}

export interface ServerHealthStatus {
  status: string;
  firebaseProjectId: string;
  supabaseStorageConfigured: boolean;
  missingSupabaseEnvVars: string[];
  paymentProviders: Array<{
    method: PaymentMethodCode;
    label: string;
    mode: 'LIVE' | 'SANDBOX';
    missingEnvVars: string[];
  }>;
}
