import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  checkServerRoleStatus,
  fetchServerHealth,
  placeOrderViaServer,
  verifyPaymentViaServer,
} from '../lib/api';
import { deleteStoredImage } from '../lib/supabaseStorage';
import { IMAGES, seedMarketplaceToFirestore } from '../data/seedData';
import { TRANSLATIONS, type TranslationBundle } from '../i18n/translations';
import {
  AppLanguage,
  AppRoute,
  ApprovalStatus,
  CartItem,
  DishAddon,
  GlobalCategory,
  MenuCategory,
  Order,
  OrderStatus,
  PaymentMethodCode,
  PaymentRecord,
  PlatformSettings,
  Product,
  Promotion,
  Restaurant,
  RestaurantPrivate,
  Review,
  SavedAddress,
  ServerHealthStatus,
  UserProfile,
  UserRole,
} from '../types';

interface PendingCartAddition {
  product: Product;
  selectedAddons: DishAddon[];
  specialInstructions: string;
  quantity: number;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

function isoFromTimestamp(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return '';
}

interface StoreContextValue {
  route: AppRoute;
  navigate: (nextRoute: AppRoute) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationBundle;
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  serverHealth: ServerHealthStatus | null;
  getIdToken: () => Promise<string | null>;

  // Auth modals & actions
  authModalMode: 'login' | 'signup' | 'reset' | null;
  authModalRoleHint: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN';
  openAuthModal: (
    mode: 'login' | 'signup' | 'reset' | null,
    roleHint?: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN'
  ) => void;
  signUpWithEmail: (params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN';
  }) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (intendedRole?: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN') => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  verificationCooldownSec: number;
  refreshAuthSession: () => Promise<void>;
  logout: () => Promise<void>;

  // Live Firestore collections
  restaurants: Restaurant[];
  products: Product[];
  categories: GlobalCategory[];
  promotions: Promotion[];
  reviews: Review[];
  orders: Order[];
  payments: PaymentRecord[];
  adminUsers: UserProfile[];
  platformSettings: PlatformSettings;
  selectedArea: string;
  setSelectedArea: (area: string) => Promise<void>;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartRestaurant: Restaurant | undefined;
  pendingCartConflict: PendingCartAddition | null;
  resolveCartConflict: (replace: boolean) => void;
  addToCart: (
    product: Product,
    selectedAddons?: DishAddon[],
    specialInstructions?: string,
    quantity?: number
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  reorderPastOrder: (order: Order) => void;

  // Checkout, Orders, Payments, Reviews
  placeOrder: (details: {
    fullName: string;
    phone: string;
    deliveryAddress: string;
    locationInstructions: string;
    notes: string;
    paymentMethod: PaymentMethodCode;
  }) => Promise<{ orderId: string; paymentId: string; mode: 'LIVE' | 'SANDBOX'; instructions: string } | null>;
  verifyPayment: (params: {
    paymentId: string;
    orderId: string;
    transactionReference: string;
    outcome: 'VERIFIED' | 'FAILED';
  }) => Promise<void>;
  updateOrderStatus: (
    orderId: string,
    nextStatus: OrderStatus,
    rejectionReason?: string
  ) => Promise<void>;
  markCodCollected: (orderId: string) => Promise<void>;
  submitReview: (params: {
    orderId: string;
    restaurantId: string;
    rating: number;
    comment: string;
  }) => Promise<void>;

  // Customer Account
  updateCustomerProfile: (patch: {
    fullName?: string;
    phone?: string;
    profileImage?: string;
    profileImagePath?: string;
  }) => Promise<void>;
  addSavedAddress: (label: string, address: string) => Promise<void>;
  setDefaultAddress: (addressId: string) => Promise<void>;
  toggleFavouriteRestaurant: (restaurantId: string) => Promise<void>;

  // Restaurant Partner Portal
  activePartnerRestaurantId: string;
  setActivePartnerRestaurantId: (id: string) => void;
  myOwnedRestaurants: Restaurant[];
  activePartnerRestaurant: Restaurant | undefined;
  activePartnerPrivate: RestaurantPrivate | null;
  activePartnerMenuCategories: MenuCategory[];
  registerRestaurant: (input: {
    name: string;
    phone: string;
    email: string;
    cuisine: string;
    area: string;
    address: string;
    openingHours: string;
    description: string;
    businessName: string;
    payoutAccount: string;
  }) => Promise<Restaurant>;
  toggleRestaurantOpen: (restaurantId: string, currentIsOpen: boolean) => Promise<void>;
  updateRestaurantBranding: (
    restaurantId: string,
    patch: Partial<
      Pick<
        Restaurant,
        | 'coverImage'
        | 'coverImagePath'
        | 'logo'
        | 'logoPath'
        | 'initials'
        | 'logoColor'
        | 'description'
        | 'phone'
        | 'openingHours'
        | 'menuLayout'
      >
    >
  ) => Promise<void>;
  updateRestaurantSettings: (
    restaurantId: string,
    publicPatch: Partial<
      Pick<Restaurant, 'name' | 'email' | 'phone' | 'minimumOrder' | 'deliveryFee' | 'prepTime' | 'prepMinutes'>
    >,
    privatePatch: {
      businessName: string;
      payoutAccount: string;
      notifySound: boolean;
      notifySms: boolean;
    }
  ) => Promise<void>;
  addMenuCategory: (restaurantId: string, name: string) => Promise<void>;
  deleteMenuCategory: (restaurantId: string, categoryId: string) => Promise<void>;
  saveProduct: (
    product: Omit<Product, 'id' | 'ownerId' | 'weeklyOrders' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  deleteProduct: (product: Product) => Promise<void>;
  toggleProductAvailability: (product: Product) => Promise<void>;

  // Admin Console
  updateRestaurantAdminStatus: (
    restaurantId: string,
    approvalStatus: ApprovalStatus
  ) => Promise<void>;
  toggleRestaurantFeatured: (restaurantId: string, currentFeatured: boolean) => Promise<void>;
  updateRestaurantCommission: (restaurantId: string, commissionRate: number) => Promise<void>;
  updateUserStatus: (userId: string, status: 'active' | 'suspended') => Promise<void>;
  saveGlobalCategory: (cat: GlobalCategory) => Promise<void>;
  deleteGlobalCategory: (categoryId: string) => Promise<void>;
  savePromotion: (promo: Promotion) => Promise<void>;
  deletePromotion: (promo: Promotion) => Promise<void>;
  savePlatformSettings: (patch: Partial<PlatformSettings>) => Promise<void>;
  seedStarterMarketplace: () => Promise<void>;

  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
}

const ADMIN_EMAILS = new Set(['barakhussan7@gmail.com', 'nathy202444@gmail.com']);

const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: 'Msosi Chap',
  currency: 'TZS',
  defaultCommission: 10,
  contactEmail: 'support@msosichap.co.tz',
  contactPhone: '+255 714 555 000',
  platformLogo: IMAGES.restZanzibar,
  heroBannerImage: IMAGES.heroFeast,
};

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      return window.localStorage.getItem('msosichap_lang') === 'sw' ? 'sw' : 'en';
    } catch {
      return 'en';
    }
  });
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [serverHealth, setServerHealth] = useState<ServerHealthStatus | null>(null);

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [ownedRestaurants, setOwnedRestaurants] = useState<Restaurant[]>([]);
  const [adminAllRestaurants, setAdminAllRestaurants] = useState<Restaurant[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<GlobalCategory[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [pendingCartConflict, setPendingCartConflict] = useState<PendingCartAddition | null>(null);
  const [selectedArea, setSelectedAreaState] = useState('Dar es Salaam, Masaki');
  const [activePartnerRestaurantId, setActivePartnerRestaurantId] = useState('');
  const [pendingRestaurantIds, setPendingRestaurantIds] = useState<string[]>([]);
  const [registeringRestaurant, setRegisteringRestaurant] = useState(false);
  const [activePartnerPrivate, setActivePartnerPrivate] = useState<RestaurantPrivate | null>(null);
  const [activePartnerMenuCategories, setActivePartnerMenuCategories] = useState<MenuCategory[]>([]);

  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'reset' | null>(null);
  const [authModalRoleHint, setAuthModalRoleHint] = useState<
    'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN'
  >('CUSTOMER');
  const [verificationCooldownSec, setVerificationCooldownSec] = useState(0);
  const [, setAuthRefreshTick] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (verificationCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setVerificationCooldownSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [verificationCooldownSec]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3800);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback(
    (nextLang: AppLanguage) => {
      setLanguageState(nextLang);
      try {
        window.localStorage.setItem('msosichap_lang', nextLang);
      } catch {
        // ignore storage restrictions
      }
      showToast(
        nextLang === 'sw' ? 'Lugha imebadilishwa kuwa Kiswahili' : 'Language switched to English',
        'info'
      );
    },
    [showToast]
  );

  const t = TRANSLATIONS[language];

  const openAuthModal = useCallback(
    (
      mode: 'login' | 'signup' | 'reset' | null,
      roleHint: 'CUSTOMER' | 'RESTAURANT_OWNER' | 'ADMIN' = 'CUSTOMER'
    ) => {
      setAuthModalRoleHint(roleHint);
      setAuthModalMode(mode);
    },
    []
  );

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  // 1. Boot Connection & Health Check
  useEffect(() => {
    testFirestoreConnection().catch(() => {});
    fetchServerHealth()
      .then((h) => setServerHealth(h))
      .catch(() => {});
  }, []);

  // 2. Firebase Auth State Listener & Role Verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setUserProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        const token = await user.getIdToken();
        const roleInfo = await checkServerRoleStatus(token).catch(() => ({
          isAdmin:
            user.emailVerified &&
            Boolean(user.email && ADMIN_EMAILS.has(user.email.toLowerCase())),
        }));
        setIsAdmin(Boolean(roleInfo.isAdmin));

        // Ensure /users/{uid} exists cleanly
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const initialName = user.displayName || user.email?.split('@')[0] || 'Msosi Chap User';
          await setDoc(userRef, {
            id: user.uid,
            fullName: initialName,
            email: user.email || '',
            phone: user.phoneNumber || '',
            role: 'CUSTOMER',
            profileImage: user.photoURL || '',
            status: 'active',
            selectedArea: 'Dar es Salaam, Masaki',
            savedAddresses: [],
            favouriteRestaurantIds: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Auth profile bootstrap warning:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // 3. Public Firestore Real-Time Listeners (Catalog, Categories, Promotions, Settings, Reviews)
  useEffect(() => {
    const unsubs: Array<() => void> = [];

    // Approved public restaurants
    const restQuery = query(
      collection(db, 'restaurants'),
      where('approvalStatus', '==', 'APPROVED')
    );
    unsubs.push(
      onSnapshot(
        restQuery,
        (snap) => {
          setRestaurants(
            snap.docs.map((d) => {
              const data = d.data() as Restaurant;
              return {
                ...data,
                id: d.id,
                createdAt: isoFromTimestamp(data.createdAt),
                updatedAt: isoFromTimestamp(data.updatedAt),
              };
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'restaurants')
      )
    );

    // Active global categories
    const catQuery = isAdmin
      ? query(collection(db, 'categories'))
      : query(collection(db, 'categories'), where('active', '==', true));
    unsubs.push(
      onSnapshot(
        catQuery,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ ...(d.data() as GlobalCategory), id: d.id }))
            .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
          setCategories(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
      )
    );

    // Products catalog (matches `resource.data.available is bool` in rules)
    const prodQuery = query(
      collection(db, 'products'),
      where('available', 'in', [true, false])
    );
    unsubs.push(
      onSnapshot(
        prodQuery,
        (snap) => {
          setProducts(
            snap.docs.map((d) => {
              const data = d.data() as Product;
              return {
                ...data,
                id: d.id,
                createdAt: isoFromTimestamp(data.createdAt),
                updatedAt: isoFromTimestamp(data.updatedAt),
              };
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'products')
      )
    );

    // Promotions
    const promoQuery = isAdmin
      ? query(collection(db, 'promotions'))
      : query(collection(db, 'promotions'), where('active', '==', true));
    unsubs.push(
      onSnapshot(
        promoQuery,
        (snap) => {
          setPromotions(snap.docs.map((d) => ({ ...(d.data() as Promotion), id: d.id })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'promotions')
      )
    );

    // Reviews
    const reviewsQuery = query(collection(db, 'reviews'), where('rating', '>=', 1));
    unsubs.push(
      onSnapshot(
        reviewsQuery,
        (snap) => {
          setReviews(
            snap.docs.map((d) => ({
              ...(d.data() as Review),
              id: d.id,
              createdAt: isoFromTimestamp(d.data().createdAt),
            }))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
      )
    );

    // Platform Settings
    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'platform'),
        (snap) => {
          if (snap.exists()) {
            setPlatformSettings(snap.data() as PlatformSettings);
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, 'settings/platform')
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [isAdmin]);

  // 4. Authenticated Private Listeners (User profile, Cart, Orders, Payments, Owned/Admin Restaurants)
  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setOwnedRestaurants([]);
      setAdminAllRestaurants([]);
      setOrders([]);
      setPayments([]);
      setAdminUsers([]);
      return;
    }

    const uid = firebaseUser.uid;
    const unsubs: Array<() => void> = [];

    // Current user document
    unsubs.push(
      onSnapshot(
        doc(db, 'users', uid),
        (snap) => {
          if (snap.exists()) {
            const profile = { ...(snap.data() as UserProfile), id: snap.id };
            setUserProfile(profile);
            if (profile.selectedArea) {
              setSelectedAreaState(profile.selectedArea);
            }
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
      )
    );

    // Persistent Firestore Cart
    unsubs.push(
      onSnapshot(
        doc(db, 'carts', uid),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as { items?: CartItem[] };
            setCart(Array.isArray(data.items) ? data.items : []);
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, `carts/${uid}`)
      )
    );

    // Owned restaurants (so owner sees pending/approved/suspended kitchens)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'restaurants'), where('ownerId', '==', uid)),
        (snap) => {
          const pendingIds = snap.docs
            .filter((d) => d.metadata.hasPendingWrites)
            .map((d) => d.id);
          setPendingRestaurantIds(pendingIds);

          const list = snap.docs.map((d) => ({
            ...(d.data() as Restaurant),
            id: d.id,
            createdAt: isoFromTimestamp(d.data().createdAt),
            updatedAt: isoFromTimestamp(d.data().updatedAt),
          }));
          setOwnedRestaurants(list);
          if (list.length > 0) {
            setActivePartnerRestaurantId((prev) => prev || list[0].id);
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'restaurants/owned')
      )
    );

    if (isAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'restaurants'),
          (snap) => {
            const list = snap.docs.map((d) => ({
              ...(d.data() as Restaurant),
              id: d.id,
              createdAt: isoFromTimestamp(d.data().createdAt),
              updatedAt: isoFromTimestamp(d.data().updatedAt),
            }));
            setAdminAllRestaurants(list);
            if (list.length > 0) {
              setActivePartnerRestaurantId((prev) => prev || list[0].id);
            }
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'restaurants/admin')
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'users'),
          (snap) => {
            setAdminUsers(
              snap.docs.map((d) => ({
                ...(d.data() as UserProfile),
                id: d.id,
                createdAt: isoFromTimestamp(d.data().createdAt),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
          (snap) => {
            setOrders(
              snap.docs.map((d) => ({
                ...(d.data() as Order),
                id: d.id,
                createdAt: isoFromTimestamp(d.data().createdAt),
                updatedAt: isoFromTimestamp(d.data().updatedAt),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'orders/admin')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'payments'), orderBy('createdAt', 'desc')),
          (snap) => {
            setPayments(
              snap.docs.map((d) => ({
                ...(d.data() as PaymentRecord),
                id: d.id,
                createdAt: isoFromTimestamp(d.data().createdAt),
                updatedAt: isoFromTimestamp(d.data().updatedAt),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'payments/admin')
        )
      );
    } else {
      // Non-admin: merge customer orders + owner restaurant orders cleanly via two listeners
      let custOrders: Order[] = [];
      let ownerOrders: Order[] = [];
      const syncMergedOrders = () => {
        const map = new Map<string, Order>();
        [...custOrders, ...ownerOrders].forEach((o) => map.set(o.id, o));
        const sorted = Array.from(map.values()).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
        setOrders(sorted);
      };

      unsubs.push(
        onSnapshot(
          query(collection(db, 'orders'), where('customerId', '==', uid)),
          (snap) => {
            custOrders = snap.docs.map((d) => ({
              ...(d.data() as Order),
              id: d.id,
              createdAt: isoFromTimestamp(d.data().createdAt),
              updatedAt: isoFromTimestamp(d.data().updatedAt),
            }));
            syncMergedOrders();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'orders/customer')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'orders'), where('restaurantOwnerId', '==', uid)),
          (snap) => {
            ownerOrders = snap.docs.map((d) => ({
              ...(d.data() as Order),
              id: d.id,
              createdAt: isoFromTimestamp(d.data().createdAt),
              updatedAt: isoFromTimestamp(d.data().updatedAt),
            }));
            syncMergedOrders();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'orders/owner')
        )
      );

      let custPays: PaymentRecord[] = [];
      let ownerPays: PaymentRecord[] = [];
      const syncMergedPayments = () => {
        const map = new Map<string, PaymentRecord>();
        [...custPays, ...ownerPays].forEach((p) => map.set(p.id, p));
        setPayments(
          Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      };

      unsubs.push(
        onSnapshot(
          query(collection(db, 'payments'), where('customerId', '==', uid)),
          (snap) => {
            custPays = snap.docs.map((d) => ({
              ...(d.data() as PaymentRecord),
              id: d.id,
              createdAt: isoFromTimestamp(d.data().createdAt),
              updatedAt: isoFromTimestamp(d.data().updatedAt),
            }));
            syncMergedPayments();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'payments/customer')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'payments'), where('restaurantOwnerId', '==', uid)),
          (snap) => {
            ownerPays = snap.docs.map((d) => ({
              ...(d.data() as PaymentRecord),
              id: d.id,
              createdAt: isoFromTimestamp(d.data().createdAt),
              updatedAt: isoFromTimestamp(d.data().updatedAt),
            }));
            syncMergedPayments();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'payments/owner')
        )
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, isAdmin]);

  // Combined restaurant pool for partner switcher & admin view
  const allKnownRestaurants = isAdmin
    ? adminAllRestaurants
    : [
        ...ownedRestaurants,
        ...restaurants.filter((r) => !ownedRestaurants.some((o) => o.id === r.id)),
      ];

  const myOwnedRestaurants = isAdmin ? adminAllRestaurants : ownedRestaurants;
  const activePartnerRestaurant =
    myOwnedRestaurants.find((r) => r.id === activePartnerRestaurantId) ?? myOwnedRestaurants[0];

  // Active partner subcollections (private billing + menuCategories)
  const isActivePartnerPending = activePartnerRestaurant
    ? pendingRestaurantIds.includes(activePartnerRestaurant.id)
    : false;

  useEffect(() => {
    if (
      !authReady ||
      !firebaseUser ||
      !activePartnerRestaurant ||
      isActivePartnerPending ||
      registeringRestaurant
    ) {
      setActivePartnerPrivate(null);
      setActivePartnerMenuCategories([]);
      return;
    }

    const restId = activePartnerRestaurant.id;
    const canReadPrivate = activePartnerRestaurant.ownerId === firebaseUser.uid || isAdmin;

    const u1 = canReadPrivate
      ? onSnapshot(
          doc(db, 'restaurants', restId, 'private', 'billing'),
          (snap) => {
            setActivePartnerPrivate(snap.exists() ? (snap.data() as RestaurantPrivate) : null);
          },
          (err) =>
            handleFirestoreError(err, OperationType.GET, `restaurants/${restId}/private/billing`)
        )
      : () => {};

    const u2 = onSnapshot(
      query(
        collection(db, 'restaurants', restId, 'menuCategories'),
        where('active', 'in', [true, false])
      ),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as MenuCategory), id: d.id }))
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setActivePartnerMenuCategories(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `restaurants/${restId}/menuCategories`)
    );
    return () => {
      u1();
      u2();
    };
  }, [
    authReady,
    firebaseUser,
    isAdmin,
    activePartnerRestaurant?.id,
    activePartnerRestaurant?.ownerId,
    isActivePartnerPending,
    registeringRestaurant,
  ]);

  // --- Auth Actions ---
  const upsertUserProfile = async (
    user: FirebaseUser,
    fullName: string,
    phone: string,
    role: Exclude<UserRole, 'ADMIN'>
  ) => {
    const userRef = doc(db, 'users', user.uid);
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        id: user.uid,
        fullName: fullName.trim().slice(0, 120) || 'Msosi Chap User',
        email: user.email || '',
        phone: phone.trim().slice(0, 32),
        role,
        profileImage: user.photoURL || '',
        status: 'active',
        selectedArea: 'Dar es Salaam, Masaki',
        savedAddresses: [],
        favouriteRestaurantIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication -> Sign-in method, or use Continue with Google below.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Please sign in instead.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
      return 'Invalid email or password.';
    }
    if (code === 'auth/user-not-found') {
      return 'No account found with that email address.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    if (code === 'auth/weak-password') {
      return 'Password should be at least 6 characters long.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Google sign-in popup was closed before finishing.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Firebase temporarily paused requests for this account due to repeated attempts. Please wait a minute before retrying, check your inbox/spam folder, or sign in with Google.';
    }
    return err instanceof Error ? err.message : 'Authentication failed';
  };

  const signUpWithEmail: StoreContextValue['signUpWithEmail'] = async ({
    fullName,
    email,
    phone,
    password,
    role,
  }) => {
    try {
      const normalizedEmail = email.trim();
      const isAdminCandidate =
        role === 'ADMIN' || ADMIN_EMAILS.has(normalizedEmail.toLowerCase());
      const firestoreRole: Exclude<UserRole, 'ADMIN'> =
        role === 'RESTAURANT_OWNER' ? 'RESTAURANT_OWNER' : 'CUSTOMER';

      const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      await upsertUserProfile(cred.user, fullName, phone, firestoreRole);

      if (isAdminCandidate) {
        await sendEmailVerification(cred.user)
          .then(() => {
            setVerificationCooldownSec(60);
          })
          .catch(() => {
            setVerificationCooldownSec(60);
          });
      }

      setAuthModalMode(null);
      if (isAdminCandidate) {
        showToast(
          ADMIN_EMAILS.has(normalizedEmail.toLowerCase())
            ? 'Account created! Check your inbox/spam for the verification link or sign in with Google.'
            : 'Account created. Only authorized emails receive Admin privileges.',
          'info'
        );
        navigate({ view: 'admin', tab: 'overview' });
      } else {
        showToast(`Welcome to Msosi Chap, ${fullName}!`);
        if (firestoreRole === 'RESTAURANT_OWNER') {
          navigate({ view: 'partner-register' });
        }
      }
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const signInWithEmail: StoreContextValue['signInWithEmail'] = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const token = await cred.user.getIdToken();
      const roleInfo = await checkServerRoleStatus(token).catch(() => ({
        isAdmin:
          cred.user.emailVerified &&
          Boolean(cred.user.email && ADMIN_EMAILS.has(cred.user.email.toLowerCase())),
      }));
      const profileSnap = await getDoc(doc(db, 'users', cred.user.uid));
      const profileRole = profileSnap.exists()
        ? (profileSnap.data().role as UserRole)
        : 'CUSTOMER';

      const wasAdminFlow = authModalRoleHint === 'ADMIN';
      setAuthModalMode(null);
      showToast('Signed in successfully');
      if (roleInfo.isAdmin || profileRole === 'ADMIN' || wasAdminFlow) {
        navigate({ view: 'admin', tab: 'overview' });
      } else if (profileRole === 'RESTAURANT_OWNER') {
        navigate({ view: 'partner-dashboard' });
      }
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const signInWithGoogle: StoreContextValue['signInWithGoogle'] = async (
    intendedRole = 'CUSTOMER'
  ) => {
    try {
      const firestoreRole: Exclude<UserRole, 'ADMIN'> =
        intendedRole === 'RESTAURANT_OWNER' ? 'RESTAURANT_OWNER' : 'CUSTOMER';
      const wasAdminFlow = intendedRole === 'ADMIN' || authModalRoleHint === 'ADMIN';

      const cred = await signInWithPopup(auth, googleProvider);
      await upsertUserProfile(
        cred.user,
        cred.user.displayName || 'Msosi Chap User',
        cred.user.phoneNumber || '',
        firestoreRole
      );
      const token = await cred.user.getIdToken();
      const roleInfo = await checkServerRoleStatus(token).catch(() => ({
        isAdmin:
          cred.user.emailVerified &&
          Boolean(cred.user.email && ADMIN_EMAILS.has(cred.user.email.toLowerCase())),
      }));
      setAuthModalMode(null);
      showToast(`Signed in as ${cred.user.displayName || cred.user.email}`);
      if (roleInfo.isAdmin || wasAdminFlow) {
        navigate({ view: 'admin', tab: 'overview' });
      } else if (firestoreRole === 'RESTAURANT_OWNER') {
        navigate({ view: 'partner-register' });
      }
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const sendPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Password reset link sent to your email', 'info');
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const sendVerificationEmail = async () => {
    if (!auth.currentUser) return;
    if (auth.currentUser.emailVerified) {
      await refreshAuthSession();
      return;
    }
    if (verificationCooldownSec > 0) {
      showToast(
        `Verification email already sent. Check your inbox/spam or wait ${verificationCooldownSec}s.`,
        'info'
      );
      return;
    }
    try {
      await sendEmailVerification(auth.currentUser);
      setVerificationCooldownSec(60);
      showToast('Verification email sent! Check your inbox/spam and click Refresh Session.', 'info');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/too-many-requests') {
        setVerificationCooldownSec(60);
        showToast(
          'Verification email was sent recently. Check your inbox/spam folder, wait a minute, or use Continue with Google.',
          'warning'
        );
        return;
      }
      showToast(formatAuthError(err), 'error');
    }
  };

  const refreshAuthSession = async () => {
    if (!auth.currentUser) return;
    try {
      await auth.currentUser.reload();
      const refreshed = auth.currentUser;
      setFirebaseUser(refreshed);
      setAuthRefreshTick((t) => t + 1);
      const token = await refreshed.getIdToken(true);
      const roleInfo = await checkServerRoleStatus(token).catch(() => ({
        isAdmin:
          refreshed.emailVerified &&
          Boolean(refreshed.email && ADMIN_EMAILS.has(refreshed.email.toLowerCase())),
      }));
      setIsAdmin(Boolean(roleInfo.isAdmin));
      showToast(
        roleInfo.isAdmin
          ? 'Admin verification confirmed!'
          : refreshed.emailVerified
          ? 'Session refreshed'
          : 'Email not verified yet — check your inbox/spam or use Google sign-in.',
        roleInfo.isAdmin ? 'success' : 'info'
      );
    } catch (err) {
      showToast(formatAuthError(err), 'warning');
    }
  };

  const logout = async () => {
    await signOut(auth);
    setCart([]);
    showToast('Signed out', 'info');
    navigate({ view: 'home' });
  };

  // --- Cart Operations (Firestore-backed for signed-in users) ---
  const persistCartItems = async (nextItems: CartItem[]) => {
    setCart(nextItems);
    if (!firebaseUser) return;
    const cartRef = doc(db, 'carts', firebaseUser.uid);
    try {
      if (nextItems.length === 0) {
        await deleteDoc(cartRef);
      } else {
        await setDoc(cartRef, {
          userId: firebaseUser.uid,
          restaurantId: nextItems[0].restaurantId,
          items: nextItems,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `carts/${firebaseUser.uid}`);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartRestaurant = allKnownRestaurants.find((r) => r.id === cart[0]?.restaurantId) ??
    restaurants.find((r) => r.id === cart[0]?.restaurantId);

  const insertCartLine = (
    current: CartItem[],
    product: Product,
    selectedAddons: DishAddon[],
    specialInstructions: string,
    quantity: number
  ): CartItem[] => {
    const addonKey = selectedAddons
      .map((a) => a.id)
      .sort()
      .join(',');
    const note = specialInstructions.trim();
    const existingIdx = current.findIndex(
      (i) =>
        i.productId === product.id &&
        i.selectedAddons
          .map((a) => a.id)
          .sort()
          .join(',') === addonKey &&
        i.specialInstructions.trim() === note
    );
    if (existingIdx >= 0) {
      return current.map((item, idx) =>
        idx === existingIdx ? { ...item, quantity: item.quantity + quantity } : item
      );
    }
    return [
      ...current,
      {
        id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: product.id,
        restaurantId: product.restaurantId,
        name: product.name,
        image: product.image,
        basePrice: product.price,
        selectedAddons,
        specialInstructions: note,
        quantity,
      },
    ];
  };

  const addToCart: StoreContextValue['addToCart'] = (
    product,
    selectedAddons = [],
    specialInstructions = '',
    quantity = 1
  ) => {
    if (!product.available) {
      showToast('This dish is currently unavailable', 'warning');
      return;
    }
    if (cart.length > 0 && cart[0].restaurantId !== product.restaurantId) {
      setPendingCartConflict({ product, selectedAddons, specialInstructions, quantity });
      return;
    }
    const next = insertCartLine(cart, product, selectedAddons, specialInstructions, quantity);
    void persistCartItems(next);
    showToast(`Added ${product.name} to cart`);
  };

  const resolveCartConflict = (replace: boolean) => {
    if (!pendingCartConflict) return;
    if (replace) {
      const { product, selectedAddons, specialInstructions, quantity } = pendingCartConflict;
      const next = insertCartLine([], product, selectedAddons, specialInstructions, quantity);
      void persistCartItems(next);
      showToast(`Started new cart with ${product.name}`);
    }
    setPendingCartConflict(null);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    const next = cart
      .map((i) => (i.id === cartItemId ? { ...i, quantity: i.quantity + delta } : i))
      .filter((i) => i.quantity > 0);
    void persistCartItems(next);
  };

  const removeCartItem = (cartItemId: string) => {
    const next = cart.filter((i) => i.id !== cartItemId);
    void persistCartItems(next);
    showToast('Removed item from cart', 'info');
  };

  const clearCart = () => {
    void persistCartItems([]);
    showToast('Cart cleared', 'info');
  };

  const reorderPastOrder = (order: Order) => {
    const next: CartItem[] = order.items.map((item, idx) => {
      const p = products.find((prod) => prod.id === item.productId);
      return {
        id: `cart-reorder-${Date.now()}-${idx}`,
        productId: item.productId,
        restaurantId: order.restaurantId,
        name: item.name,
        image: p?.image ?? IMAGES.dishChickenBiryani,
        basePrice: p?.price ?? item.unitPrice,
        selectedAddons: [],
        specialInstructions: item.specialInstructions ?? '',
        quantity: item.quantity,
      };
    });
    void persistCartItems(next);
    showToast(`Loaded items from ${order.restaurantName} into cart`);
    navigate({ view: 'cart' });
  };

  // --- Authoritative Server Order Placement & Payment Verification ---
  const placeOrder: StoreContextValue['placeOrder'] = async (details) => {
    if (!firebaseUser) {
      openAuthModal('login');
      showToast('Please sign in to place your order', 'warning');
      return null;
    }
    if (cart.length === 0) return null;

    const idToken = await firebaseUser.getIdToken();
    const res = await placeOrderViaServer(idToken, {
      restaurantId: cart[0].restaurantId,
      items: cart.map((c) => ({
        productId: c.productId,
        quantity: c.quantity,
        selectedAddonIds: c.selectedAddons.map((a) => a.id),
        specialInstructions: c.specialInstructions,
      })),
      deliveryAddress: details.deliveryAddress,
      customerDetails: {
        fullName: details.fullName,
        phone: details.phone,
        locationInstructions: details.locationInstructions,
      },
      paymentMethod: details.paymentMethod,
      notes: details.notes,
    });

    setCart([]);
    showToast(`Order ${res.orderNumber} placed!`);
    return {
      orderId: res.orderId,
      paymentId: res.paymentId,
      mode: res.payment.mode,
      instructions: res.payment.instructions,
    };
  };

  const verifyPayment: StoreContextValue['verifyPayment'] = async (params) => {
    const idToken = await getIdToken();
    if (!idToken) throw new Error('Authentication required');
    const result = await verifyPaymentViaServer(idToken, params);
    showToast(
      result.paymentStatus === 'PAID'
        ? 'Payment verified successfully!'
        : 'Payment marked failed',
      result.paymentStatus === 'PAID' ? 'success' : 'warning'
    );
  };

  const updateOrderStatus: StoreContextValue['updateOrderStatus'] = async (
    orderId,
    nextStatus,
    rejectionReason
  ) => {
    const path = `orders/${orderId}`;
    try {
      const payload: Record<string, unknown> = {
        orderStatus: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (rejectionReason) payload.rejectionReason = rejectionReason.slice(0, 300);
      await updateDoc(doc(db, 'orders', orderId), payload);
      showToast(`Order status updated to ${nextStatus}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const markCodCollected = async (orderId: string) => {
    const path = `orders/${orderId}`;
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        paymentStatus: 'PAID',
        updatedAt: serverTimestamp(),
      });
      showToast('Cash on delivery marked collected');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const submitReview: StoreContextValue['submitReview'] = async ({
    orderId,
    restaurantId,
    rating,
    comment,
  }) => {
    if (!firebaseUser) return;
    const reviewId = `rev-${orderId}`;
    try {
      await setDoc(doc(db, 'reviews', reviewId), {
        id: reviewId,
        customerId: firebaseUser.uid,
        customerName: userProfile?.fullName || firebaseUser.displayName || 'Customer',
        restaurantId,
        orderId,
        rating,
        comment: comment.trim().slice(0, 800),
        createdAt: serverTimestamp(),
      });
      showToast('Thank you for reviewing your meal!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `reviews/${reviewId}`);
    }
  };

  // --- Customer Profile Actions ---
  const setSelectedArea = async (area: string) => {
    setSelectedAreaState(area);
    if (firebaseUser) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          selectedArea: area,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
    showToast(`Location set to ${area}`, 'info');
  };

  const updateCustomerProfile: StoreContextValue['updateCustomerProfile'] = async (patch) => {
    if (!firebaseUser) return;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      showToast('Profile saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const addSavedAddress = async (label: string, address: string) => {
    if (!firebaseUser || !userProfile) return;
    const current = userProfile.savedAddresses || [];
    const next: SavedAddress[] = [
      ...current,
      {
        id: `addr-${Date.now()}`,
        label: label.trim().slice(0, 60),
        address: address.trim().slice(0, 260),
        isDefault: current.length === 0,
      },
    ].slice(0, 10);
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        savedAddresses: next,
        updatedAt: serverTimestamp(),
      });
      showToast('Address saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const setDefaultAddress = async (addressId: string) => {
    if (!firebaseUser || !userProfile) return;
    const next = (userProfile.savedAddresses || []).map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    }));
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        savedAddresses: next,
        updatedAt: serverTimestamp(),
      });
      showToast('Default delivery address updated', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const toggleFavouriteRestaurant = async (restaurantId: string) => {
    if (!firebaseUser || !userProfile) {
      openAuthModal('login');
      return;
    }
    const current = userProfile.favouriteRestaurantIds || [];
    const exists = current.includes(restaurantId);
    const next = exists
      ? current.filter((id) => id !== restaurantId)
      : [...current, restaurantId].slice(0, 50);
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        favouriteRestaurantIds: next,
        updatedAt: serverTimestamp(),
      });
      showToast(exists ? 'Removed from saved kitchens' : 'Saved to favourites', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  // --- Restaurant Partner Operations ---
  const registerRestaurant: StoreContextValue['registerRestaurant'] = async (input) => {
    if (!firebaseUser) throw new Error('Please sign in first to register a restaurant.');
    const restId = `rest-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const slug =
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || restId;
    const initials =
      input.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('') || 'MC';

    const newRest: Restaurant = {
      id: restId,
      ownerId: firebaseUser.uid,
      name: input.name.trim(),
      slug,
      initials,
      description: input.description.trim(),
      logo: IMAGES.dishSnapperPilau,
      logoColor: '#145C42',
      coverImage: IMAGES.restZanzibar,
      cuisine: input.cuisine.trim(),
      area: input.area.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      openingHours: input.openingHours.trim() || '09:00 – 22:00 daily',
      deliveryFee: 3500,
      minimumOrder: 10000,
      prepTime: '20–30 min',
      prepMinutes: 25,
      priceTier: '$$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: false,
      approvalStatus: 'PENDING',
      commissionRate: 10,
      rating: 5.0,
      ratingCount: 0,
    };

    setRegisteringRestaurant(true);
    try {
      // 1. Commit parent restaurant doc first so Firestore rules get() sees it before subcollection writes
      await setDoc(doc(db, 'restaurants', restId), {
        ...newRest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 2. Atomically create private billing + default menu categories
      const batch = writeBatch(db);
      batch.set(doc(db, 'restaurants', restId, 'private', 'billing'), {
        ownerId: firebaseUser.uid,
        businessName: input.businessName.trim() || `${input.name} Ltd`,
        payoutAccount: input.payoutAccount.trim() || `Vodacom M-Pesa • ${input.phone}`,
        notifySound: true,
        notifySms: true,
        updatedAt: serverTimestamp(),
      });
      const defaultCats = ['Signature Dishes', 'Drinks & Sides'];
      for (let i = 0; i < defaultCats.length; i++) {
        const catId = `${restId}-cat-${i + 1}`;
        batch.set(doc(db, 'restaurants', restId, 'menuCategories', catId), {
          id: catId,
          restaurantId: restId,
          name: defaultCats[i],
          sortOrder: i + 1,
          active: true,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setActivePartnerRestaurantId(restId);
      showToast('Restaurant submitted! Awaiting admin approval.');
      return newRest;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `restaurants/${restId}`);
    } finally {
      setRegisteringRestaurant(false);
    }
  };

  const toggleRestaurantOpen = async (restaurantId: string, currentIsOpen: boolean) => {
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        isOpen: !currentIsOpen,
        updatedAt: serverTimestamp(),
      });
      showToast(!currentIsOpen ? 'Store is now Open' : 'Store marked Closed', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateRestaurantBranding: StoreContextValue['updateRestaurantBranding'] = async (
    restaurantId,
    patch
  ) => {
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
      showToast('Storefront branding published');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateRestaurantSettings: StoreContextValue['updateRestaurantSettings'] = async (
    restaurantId,
    publicPatch,
    privatePatch
  ) => {
    const rest = allKnownRestaurants.find((r) => r.id === restaurantId);
    if (!rest) return;
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        ...publicPatch,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'restaurants', restaurantId, 'private', 'billing'), {
        ownerId: rest.ownerId,
        ...privatePatch,
        updatedAt: serverTimestamp(),
      });
      showToast('Restaurant settings saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const addMenuCategory = async (restaurantId: string, name: string) => {
    const catId = `mcat-${Date.now()}`;
    try {
      await setDoc(doc(db, 'restaurants', restaurantId, 'menuCategories', catId), {
        id: catId,
        restaurantId,
        name: name.trim().slice(0, 80),
        sortOrder: activePartnerMenuCategories.length + 1,
        active: true,
        createdAt: serverTimestamp(),
      });
      showToast(`Created menu category "${name}"`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `restaurants/${restaurantId}/menuCategories/${catId}`);
    }
  };

  const deleteMenuCategory = async (restaurantId: string, categoryId: string) => {
    try {
      await deleteDoc(doc(db, 'restaurants', restaurantId, 'menuCategories', categoryId));
      showToast('Category removed', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `restaurants/${restaurantId}/menuCategories/${categoryId}`);
    }
  };

  const saveProduct: StoreContextValue['saveProduct'] = async (productInput, existingId) => {
    if (!firebaseUser) return;
    const prodId = existingId || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const rest = allKnownRestaurants.find((r) => r.id === productInput.restaurantId);
    const ownerId = rest?.ownerId || firebaseUser.uid;
    try {
      if (existingId) {
        await updateDoc(doc(db, 'products', existingId), {
          categoryId: productInput.categoryId,
          categoryName: productInput.categoryName,
          name: productInput.name,
          description: productInput.description,
          image: productInput.image,
          ...(productInput.imagePath ? { imagePath: productInput.imagePath } : {}),
          price: productInput.price,
          available: productInput.available,
          featured: productInput.featured,
          addOns: productInput.addOns,
          updatedAt: serverTimestamp(),
        });
        showToast(`Updated "${productInput.name}"`);
      } else {
        await setDoc(doc(db, 'products', prodId), {
          ...productInput,
          id: prodId,
          ownerId,
          weeklyOrders: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(`Added "${productInput.name}" to menu`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${prodId}`);
    }
  };

  const deleteProduct = async (product: Product) => {
    try {
      await deleteDoc(doc(db, 'products', product.id));
      if (product.imagePath) {
        const token = await getIdToken();
        if (token) {
          await deleteStoredImage('food-images', product.imagePath, token, product.restaurantId).catch(() => {});
        }
      }
      showToast(`Deleted "${product.name}"`, 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${product.id}`);
    }
  };

  const toggleProductAvailability = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        available: !product.available,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  // --- Admin Operations ---
  const updateRestaurantAdminStatus = async (
    restaurantId: string,
    approvalStatus: ApprovalStatus
  ) => {
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        approvalStatus,
        updatedAt: serverTimestamp(),
      });
      showToast(`Restaurant marked ${approvalStatus}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const toggleRestaurantFeatured = async (restaurantId: string, currentFeatured: boolean) => {
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        isFeatured: !currentFeatured,
        updatedAt: serverTimestamp(),
      });
      showToast(!currentFeatured ? 'Restaurant featured on homepage' : 'Removed from featured', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateRestaurantCommission = async (restaurantId: string, commissionRate: number) => {
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        commissionRate,
        updatedAt: serverTimestamp(),
      });
      showToast(`Updated commission rate to ${commissionRate}%`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `restaurants/${restaurantId}`);
    }
  };

  const updateUserStatus = async (userId: string, status: 'active' | 'suspended') => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`User status updated to ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const saveGlobalCategory = async (cat: GlobalCategory) => {
    try {
      await setDoc(doc(db, 'categories', cat.id), cat);
      showToast(`Saved category "${cat.name}"`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${cat.id}`);
    }
  };

  const deleteGlobalCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
      showToast('Global category deleted', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
    }
  };

  const savePromotion = async (promo: Promotion) => {
    try {
      await setDoc(doc(db, 'promotions', promo.id), {
        ...promo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`Published promotion "${promo.title}"`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `promotions/${promo.id}`);
    }
  };

  const deletePromotion = async (promo: Promotion) => {
    try {
      await deleteDoc(doc(db, 'promotions', promo.id));
      if (promo.imagePath) {
        const token = await getIdToken();
        if (token) {
          await deleteStoredImage('promotion-images', promo.imagePath, token).catch(() => {});
        }
      }
      showToast('Promotion deleted', 'info');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `promotions/${promo.id}`);
    }
  };

  const savePlatformSettings = async (patch: Partial<PlatformSettings>) => {
    try {
      await setDoc(doc(db, 'settings', 'platform'), {
        ...platformSettings,
        ...patch,
        updatedAt: serverTimestamp(),
      });
      showToast('Platform settings saved to Firestore');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/platform');
    }
  };

  const seedStarterMarketplace = async () => {
    if (!firebaseUser || !isAdmin) {
      showToast('Administrator privileges required to seed starter marketplace', 'error');
      return;
    }
    await seedMarketplaceToFirestore(firebaseUser.uid);
    showToast('Seeded Dar es Salaam restaurants, categories, dishes, and settings!');
  };

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        language,
        setLanguage,
        t,
        authReady,
        firebaseUser,
        userProfile,
        isAdmin,
        serverHealth,
        getIdToken,
        authModalMode,
        authModalRoleHint,
        openAuthModal,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        sendPasswordReset,
        sendVerificationEmail,
        verificationCooldownSec,
        refreshAuthSession,
        logout,
        restaurants,
        products,
        categories,
        promotions,
        reviews,
        orders,
        payments,
        adminUsers,
        platformSettings,
        selectedArea,
        setSelectedArea,
        cart,
        cartCount,
        cartRestaurant,
        pendingCartConflict,
        resolveCartConflict,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        clearCart,
        reorderPastOrder,
        placeOrder,
        verifyPayment,
        updateOrderStatus,
        markCodCollected,
        submitReview,
        updateCustomerProfile,
        addSavedAddress,
        setDefaultAddress,
        toggleFavouriteRestaurant,
        activePartnerRestaurantId,
        setActivePartnerRestaurantId,
        myOwnedRestaurants,
        activePartnerRestaurant,
        activePartnerPrivate,
        activePartnerMenuCategories,
        registerRestaurant,
        toggleRestaurantOpen,
        updateRestaurantBranding,
        updateRestaurantSettings,
        addMenuCategory,
        deleteMenuCategory,
        saveProduct,
        deleteProduct,
        toggleProductAvailability,
        updateRestaurantAdminStatus,
        toggleRestaurantFeatured,
        updateRestaurantCommission,
        updateUserStatus,
        saveGlobalCategory,
        deleteGlobalCategory,
        savePromotion,
        deletePromotion,
        savePlatformSettings,
        seedStarterMarketplace,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
