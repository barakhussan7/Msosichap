import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  LayoutDashboard,
  Megaphone,
  Menu,
  Pencil,
  Plus,
  Receipt,
  Settings,
  ShieldAlert,
  Star,
  Store,
  Tags,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { IMAGES, formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { ImageUploader } from '../../components/ImageUploader';
import {
  AdminTab,
  ApprovalStatus,
  GlobalCategory,
  OrderStatus,
  Promotion,
} from '../../types';

const STATUS_BADGE: Record<ApprovalStatus, string> = {
  APPROVED: 'bg-light-success-container text-light-on-success-container',
  PENDING: 'bg-light-warning-container text-light-on-warning-container',
  SUSPENDED: 'bg-light-error-container text-light-on-error-container',
  REJECTED: 'bg-light-surface-container text-light-on-surface-variant',
};

export const AdminPortalPage: React.FC<{ initialTab?: AdminTab }> = ({ initialTab }) => {
  const {
    language,
    setLanguage,
    t,
    authReady,
    firebaseUser,
    userProfile,
    isAdmin,
    serverHealth,
    openAuthModal,
    sendVerificationEmail,
    verificationCooldownSec,
    refreshAuthSession,
    signInWithGoogle,
    logout,
    myOwnedRestaurants,
    orders,
    payments,
    adminUsers,
    categories,
    promotions,
    platformSettings,
    updateRestaurantAdminStatus,
    toggleRestaurantFeatured,
    updateRestaurantCommission,
    updateUserStatus,
    updateOrderStatus,
    saveGlobalCategory,
    deleteGlobalCategory,
    savePromotion,
    deletePromotion,
    savePlatformSettings,
    seedStarterMarketplace,
    navigate,
    showToast,
    toast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>(initialTab ?? 'overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authActionBusy, setAuthActionBusy] = useState(false);
  const [authActionError, setAuthActionError] = useState<string | null>(null);

  // Restaurants filter & inline commission drafts
  const [restFilter, setRestFilter] = useState<'ALL' | ApprovalStatus>('ALL');
  const [restSearch, setRestSearch] = useState('');
  const [commissionDrafts, setCommissionDrafts] = useState<Record<string, string>>({});

  // Customers & Orders search
  const [userSearch, setUserSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'ALL' | OrderStatus>('ALL');

  // Category form state
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImage, setCatImage] = useState(IMAGES.dishSnapperPilau);
  const [catImagePath, setCatImagePath] = useState('');
  const [catSortOrder, setCatSortOrder] = useState('10');
  const [catActive, setCatActive] = useState(true);
  const [catBusy, setCatBusy] = useState(false);

  // Promotion form state
  const [editingPromoId, setEditingPromoId] = useState<string | null>(null);
  const [promoTitle, setPromoTitle] = useState('');
  const [promoBadge, setPromoBadge] = useState('Weekend Promo');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoImage, setPromoImage] = useState(IMAGES.heroFeast);
  const [promoImagePath, setPromoImagePath] = useState('');
  const [promoRestaurantId, setPromoRestaurantId] = useState('');
  const [promoDiscountType, setPromoDiscountType] =
    useState<Promotion['discountType']>('PERCENTAGE');
  const [promoDiscountValue, setPromoDiscountValue] = useState('15');
  const [promoStartDate, setPromoStartDate] = useState('2026-11-01');
  const [promoEndDate, setPromoEndDate] = useState('2026-12-31');
  const [promoActive, setPromoActive] = useState(true);
  const [promoBusy, setPromoBusy] = useState(false);

  // Settings form state
  const [platformName, setPlatformName] = useState(platformSettings.platformName);
  const [defaultCommission, setDefaultCommission] = useState(
    String(platformSettings.defaultCommission)
  );
  const [contactEmail, setContactEmail] = useState(platformSettings.contactEmail);
  const [contactPhone, setContactPhone] = useState(platformSettings.contactPhone);
  const [seeding, setSeeding] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const allRestaurants = myOwnedRestaurants;
  const pendingRestaurants = useMemo(
    () => allRestaurants.filter((r) => r.approvalStatus === 'PENDING'),
    [allRestaurants]
  );
  const approvedRestaurants = useMemo(
    () => allRestaurants.filter((r) => r.approvalStatus === 'APPROVED'),
    [allRestaurants]
  );

  const validOrders = useMemo(
    () => orders.filter((o) => o.orderStatus !== 'REJECTED' && o.orderStatus !== 'CANCELLED'),
    [orders]
  );
  const totalGmv = useMemo(
    () => validOrders.reduce((sum, o) => sum + (o.total || 0), 0),
    [validOrders]
  );
  const totalCommission = useMemo(
    () => validOrders.reduce((sum, o) => sum + (o.commission || 0), 0),
    [validOrders]
  );
  const completedOrdersCount = useMemo(
    () => orders.filter((o) => o.orderStatus === 'COMPLETED').length,
    [orders]
  );

  // Live 7-day Recharts GMV & Commission dataset from Firestore orders
  const chartData = useMemo(() => {
    const days: Array<{ key: string; label: string; gmv: number; commission: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ key, label, gmv: 0, commission: 0 });
    }
    for (const o of validOrders) {
      const dayKey = (o.createdAt || '').slice(0, 10);
      const bucket = days.find((d) => d.key === dayKey);
      if (bucket) {
        bucket.gmv += o.total || 0;
        bucket.commission += o.commission || 0;
      }
    }
    return days;
  }, [validOrders]);

  const paymentByOrderId = useMemo(() => {
    const map = new Map<string, (typeof payments)[number]>();
    for (const p of payments) {
      map.set(p.orderId, p);
    }
    return map;
  }, [payments]);

  const customerOrderStats = useMemo(() => {
    const stats = new Map<string, { count: number; spent: number }>();
    for (const o of orders) {
      const prev = stats.get(o.customerId) || { count: 0, spent: 0 };
      const addSpent = o.orderStatus !== 'REJECTED' && o.orderStatus !== 'CANCELLED' ? o.total : 0;
      stats.set(o.customerId, { count: prev.count + 1, spent: prev.spent + addSpent });
    }
    return stats;
  }, [orders]);

  // Auth & Role Guards
  if (!authReady) {
    return (
      <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
        <div className="font-label text-label-lg text-light-on-surface-variant">
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-8 flex flex-col gap-4 text-center">
          <ShieldAlert className="w-11 h-11 text-light-primary mx-auto" />
          <h1 className="font-headline text-headline-sm">{t.admin.portalTitle}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t.admin.portalSubtitle}
          </p>
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('login', 'ADMIN')}
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
            >
              {t.admin.signIn}
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup', 'ADMIN')}
              className="px-6 py-2.5 rounded-full bg-light-primary-container text-light-on-primary-container border border-light-primary/30 font-label text-label-lg hover:bg-light-primary-container/80"
            >
              {t.admin.signUpAsAdmin}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="px-6 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
            >
              {t.admin.marketplaceHome}
            </button>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-full font-label text-label-sm border ${
                language === 'en'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('sw')}
              className={`px-3 py-1 rounded-full font-label text-label-sm border ${
                language === 'sw'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
              }`}
            >
              Kiswahili
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const isUnverifiedAdminEmail =
      !firebaseUser.emailVerified &&
      ['barakhussan7@gmail.com', 'nathy202444@gmail.com'].includes(
        firebaseUser.email?.toLowerCase() || ''
      );

    return (
      <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-8 flex flex-col gap-4 text-center">
          <AlertTriangle className="w-11 h-11 text-light-error mx-auto" />
          <h1 className="font-headline text-headline-sm">
            {isUnverifiedAdminEmail ? 'Verify Email for Admin Access' : 'Admin Access Restricted'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {isUnverifiedAdminEmail ? (
              <>
                You are signed in as <strong>{firebaseUser.email}</strong> via Email/Password, but
                your email is not verified yet. Firestore security rules require a verified email
                for admin access — verify your email or sign in with Google.
              </>
            ) : (
              <>
                Signed in as <strong>{firebaseUser.email}</strong>. Administrator privileges are
                provisioned server-side and cannot be self-assigned.
              </>
            )}
          </p>

          {isUnverifiedAdminEmail && (
            <div className="flex flex-col gap-2 pt-1">
              {authActionError && (
                <div className="p-2.5 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm">
                  {authActionError}
                </div>
              )}
              <button
                type="button"
                disabled={authActionBusy}
                onClick={async () => {
                  setAuthActionError(null);
                  setAuthActionBusy(true);
                  try {
                    await signInWithGoogle('ADMIN');
                  } catch (err) {
                    setAuthActionError(
                      err instanceof Error ? err.message : 'Google sign-in failed'
                    );
                  } finally {
                    setAuthActionBusy(false);
                  }
                }}
                className="w-full py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-60"
              >
                Continue with Google (Instant Verified Admin)
              </button>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  disabled={authActionBusy || verificationCooldownSec > 0}
                  onClick={async () => {
                    setAuthActionError(null);
                    setAuthActionBusy(true);
                    try {
                      await sendVerificationEmail();
                    } finally {
                      setAuthActionBusy(false);
                    }
                  }}
                  className="px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md disabled:opacity-55"
                >
                  {verificationCooldownSec > 0
                    ? `Resend in ${verificationCooldownSec}s`
                    : 'Send Verification Email'}
                </button>
                <button
                  type="button"
                  disabled={authActionBusy}
                  onClick={async () => {
                    setAuthActionError(null);
                    setAuthActionBusy(true);
                    try {
                      await refreshAuthSession();
                    } finally {
                      setAuthActionBusy(false);
                    }
                  }}
                  className="px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md disabled:opacity-60"
                >
                  Refresh Session
                </button>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Tip: Firebase limits verification emails to one per minute. Check your spam folder
                for the link we sent on signup, or use Google sign-in above.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 justify-center pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
            >
              {t.admin.backMarketplace}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-dashboard' })}
              className="px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
            >
              {t.admin.restaurantPortal}
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                openAuthModal('login', 'ADMIN');
              }}
              className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
            >
              {t.admin.switchAccount}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: t.admin.overview, icon: LayoutDashboard },
    {
      id: 'restaurants',
      label: t.admin.restaurants,
      icon: Store,
      badge: pendingRestaurants.length,
    },
    { id: 'customers', label: t.admin.users, icon: Users },
    { id: 'orders', label: t.admin.orders, icon: Receipt },
    { id: 'categories', label: t.admin.categories, icon: Tags },
    { id: 'promotions', label: t.admin.promotions, icon: Megaphone },
    { id: 'settings', label: t.admin.settings, icon: Settings },
  ];

  const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Marketplace Overview',
      subtitle: 'Live Firestore GMV, partner approvals, and platform commission telemetry',
    },
    restaurants: {
      title: 'Restaurants & Approvals',
      subtitle: 'Approve applications, suspend kitchens, toggle featured spots, and set commissions',
    },
    customers: {
      title: 'Users Directory',
      subtitle: 'Customers and restaurant partners registered on Msosi Chap',
    },
    orders: {
      title: 'Marketplace Orders & Payments',
      subtitle: 'Real-time order tracking, payment verification modes, and commission splits',
    },
    categories: {
      title: 'Craving Categories',
      subtitle: 'Manage global food categories displayed on the marketplace homepage',
    },
    promotions: {
      title: 'Promotional Campaigns',
      subtitle: 'Upload campaign banners to Supabase Storage and target partner offers',
    },
    settings: {
      title: 'Platform Settings & Infrastructure',
      subtitle: 'Configure marketplace brand assets, commission defaults, and seed starter data',
    },
  };

  // Filtered lists
  const filteredRestaurants = allRestaurants.filter((r) => {
    const matchesStatus = restFilter === 'ALL' || r.approvalStatus === restFilter;
    const q = restSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.area.toLowerCase().includes(q) ||
      r.cuisine.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredUsers = adminUsers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'ALL' || o.orderStatus === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.restaurantName.toLowerCase().includes(q) ||
      o.customerDetails.fullName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  // Handlers: Categories
  const resetCategoryForm = () => {
    setEditingCatId(null);
    setCatName('');
    setCatDesc('');
    setCatImage(IMAGES.dishSnapperPilau);
    setCatImagePath('');
    setCatSortOrder('10');
    setCatActive(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      showToast('Category name is required', 'warning');
      return;
    }
    setCatBusy(true);
    try {
      const slugId =
        editingCatId ||
        `cat-${catName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || Date.now()}`;
      const payload: GlobalCategory = {
        id: slugId,
        name: catName.trim().slice(0, 80),
        description: catDesc.trim().slice(0, 400),
        image: catImage || IMAGES.dishSnapperPilau,
        active: catActive,
        sortOrder: Math.max(0, Math.min(1000, parseInt(catSortOrder, 10) || 10)),
        ...(catImagePath ? { imagePath: catImagePath } : {}),
      };
      await saveGlobalCategory(payload);
      resetCategoryForm();
    } finally {
      setCatBusy(false);
    }
  };

  // Handlers: Promotions
  const resetPromoForm = () => {
    setEditingPromoId(null);
    setPromoTitle('');
    setPromoBadge('Weekend Promo');
    setPromoDesc('');
    setPromoImage(IMAGES.heroFeast);
    setPromoImagePath('');
    setPromoRestaurantId('');
    setPromoDiscountType('PERCENTAGE');
    setPromoDiscountValue('15');
    setPromoStartDate('2026-11-01');
    setPromoEndDate('2026-12-31');
    setPromoActive(true);
  };

  const handleSavePromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (promoTitle.trim().length < 2) {
      showToast('Promotion title must be at least 2 characters', 'warning');
      return;
    }
    setPromoBusy(true);
    try {
      const id = editingPromoId || `promo-${Date.now()}`;
      const payload: Promotion = {
        id,
        title: promoTitle.trim().slice(0, 140),
        description: promoDesc.trim().slice(0, 600) || promoTitle.trim(),
        image: promoImage || IMAGES.heroFeast,
        discountType: promoDiscountType,
        discountValue: Math.max(0, Number(promoDiscountValue) || 0),
        active: promoActive,
        startDate: promoStartDate || '2026-11-01',
        endDate: promoEndDate || '2026-12-31',
        ...(promoBadge.trim() ? { badge: promoBadge.trim().slice(0, 60) } : {}),
        ...(promoImagePath ? { imagePath: promoImagePath } : {}),
        ...(promoRestaurantId ? { restaurantId: promoRestaurantId } : {}),
      };
      await savePromotion(payload);
      resetPromoForm();
    } finally {
      setPromoBusy(false);
    }
  };

  // Handler: Platform Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await savePlatformSettings({
        platformName: platformName.trim() || 'Msosi Chap',
        currency: 'TZS',
        defaultCommission: Math.max(0, Math.min(50, Number(defaultCommission) || 10)),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSeedMarketplace = async () => {
    setSeeding(true);
    try {
      await seedStarterMarketplace();
    } finally {
      setSeeding(false);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-gutter-xl">
        <button
          type="button"
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-gutter-sm text-left"
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-secondary text-light-on-secondary shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </span>
          <div>
            <span className="font-headline text-title-md text-light-on-primary block leading-none">
              {platformSettings.platformName}
            </span>
            <span className="font-label text-label-sm text-light-primary-container">
              {t.admin.adminConsole}
            </span>
          </div>
        </button>

        <nav aria-label="Admin navigation" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors ${
                  active
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-primary-container hover:bg-light-tertiary'
                }`}
              >
                <span className="flex items-center gap-gutter-sm">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-light-tertiary pt-gutter-md flex flex-col gap-1">
          <button
            type="button"
            onClick={() => navigate({ view: 'home' })}
            className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-light-primary-container hover:bg-light-tertiary font-label text-label-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.partner.marketplace}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'partner-dashboard' })}
            className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-light-primary-container hover:bg-light-tertiary font-label text-label-md"
          >
            <Store className="w-4 h-4" />
            <span>{t.admin.restaurantPortal}</span>
          </button>
        </div>
      </div>

      <div className="p-gutter-md rounded-lg bg-light-tertiary flex items-center gap-gutter-sm">
        <div className="w-9 h-9 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center font-headline text-title-sm shrink-0">
          {(userProfile?.fullName || firebaseUser.email || 'AD').slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <span className="font-title text-title-sm text-light-on-primary block truncate">
            {userProfile?.fullName || 'Platform Admin'}
          </span>
          <span className="font-body text-body-sm text-light-primary-container block truncate">
            {firebaseUser.email}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface font-body">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[264px] shrink-0 bg-light-primary text-light-on-primary flex-col p-gutter-lg min-h-screen sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-dark-charcoal/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] bg-light-primary text-light-on-primary p-gutter-lg h-full overflow-y-auto shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg lg:px-gutter-xl h-20 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant text-light-on-surface shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
                {tabTitles[tab].title}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {tabTitles[tab].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low p-0.5">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors ${
                  language === 'en'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('sw')}
                className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors ${
                  language === 'sw'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Kiswahili
              </button>
            </div>
            <span className="px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md tabular-nums whitespace-nowrap">
              Default Commission: {platformSettings.defaultCommission}%
            </span>
          </div>
        </header>

        <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl">
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <>
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Registered Users
                  </span>
                  <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {adminUsers.length}
                  </span>
                  <span className="font-body text-body-sm text-light-success">
                    {adminUsers.filter((u) => u.status === 'active').length} active accounts
                  </span>
                </article>

                <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Partner Restaurants
                  </span>
                  <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {allRestaurants.length}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {approvedRestaurants.length} live • {pendingRestaurants.length} pending
                  </span>
                </article>

                <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Total Orders
                  </span>
                  <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {orders.length}
                  </span>
                  <span className="font-body text-body-sm text-light-success">
                    {completedOrdersCount} completed
                  </span>
                </article>

                <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Gross GMV &amp; Commission
                  </span>
                  <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                    {formatTZS(totalGmv)}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Commission earned: {formatTZS(totalCommission)}
                  </span>
                </article>
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                {/* Recharts 7-Day GMV & Commission Chart */}
                <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface">
                        7-Day Platform GMV &amp; Commission
                      </h2>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Live aggregation from Firestore orders
                      </p>
                    </div>
                    <span className="font-title text-title-md text-light-primary tabular-nums">
                      {formatTZS(totalCommission)} comm.
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#DDE3DE" />
                        <XAxis dataKey="label" tick={{ fill: '#525B56', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#525B56', fontSize: 12 }} />
                        <Tooltip
                          formatter={(value: unknown, name: unknown) => [
                            formatTZS(Number(value || 0)),
                            name === 'gmv' ? 'Gross GMV' : 'Commission',
                          ]}
                        />
                        <Legend />
                        <Bar dataKey="gmv" name="Gross GMV" fill="#145C42" radius={[6, 6, 0, 0]} />
                        <Bar
                          dataKey="commission"
                          name="Commission"
                          fill="#F5B942"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Pending Restaurant Approvals */}
                <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-headline-sm text-light-on-surface">
                      Pending Approvals ({pendingRestaurants.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('restaurants')}
                      className="font-label text-label-md text-light-primary hover:underline"
                    >
                      Manage all
                    </button>
                  </div>

                  {pendingRestaurants.length === 0 ? (
                    <div className="py-8 text-center flex flex-col items-center gap-2 text-light-on-surface-variant">
                      <CheckCircle2 className="w-8 h-8 text-light-success" />
                      <p className="font-body text-body-md">
                        All partner restaurant applications have been reviewed.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-gutter-sm">
                      {pendingRestaurants.slice(0, 4).map((r) => (
                        <div
                          key={r.id}
                          className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm"
                        >
                          <div className="min-w-0">
                            <span className="font-title text-title-sm text-light-on-surface block truncate">
                              {r.name}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant block truncate">
                              {r.cuisine} • {r.area}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => void updateRestaurantAdminStatus(r.id, 'APPROVED')}
                              className="px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-tertiary"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => void updateRestaurantAdminStatus(r.id, 'REJECTED')}
                              className="px-2.5 py-1.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-90"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {allRestaurants.length === 0 && (
                    <div className="p-4 rounded-lg bg-light-primary-container/40 border border-light-primary/30 flex flex-col gap-2">
                      <p className="font-body text-body-sm text-light-on-surface">
                        Your Firestore marketplace is currently empty. Seed starter Dar es Salaam
                        restaurants, categories, and dishes in one click.
                      </p>
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={() => void handleSeedMarketplace()}
                        className="self-start px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50"
                      >
                        {seeding ? 'Seeding Firestore...' : 'Seed Starter Marketplace'}
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Recent Transactions */}
              <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Recent Marketplace Transactions
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    Full ledger
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant py-4">
                    No marketplace orders recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                          <th className="py-3 pr-4">Order</th>
                          <th className="py-3 px-4">Restaurant</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Total</th>
                          <th className="py-3 px-4">Commission</th>
                          <th className="py-3 px-4">Payment</th>
                          <th className="py-3 pl-4">Stage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                        {orders.slice(0, 8).map((o) => (
                          <tr key={o.id}>
                            <td className="py-3 pr-4 font-mono text-mono-md tabular-nums">
                              {o.orderNumber}
                            </td>
                            <td className="py-3 px-4">{o.restaurantName}</td>
                            <td className="py-3 px-4">{o.customerDetails.fullName}</td>
                            <td className="py-3 px-4 font-medium tabular-nums">
                              {formatTZS(o.total)}
                            </td>
                            <td className="py-3 px-4 text-light-primary tabular-nums">
                              {formatTZS(o.commission)}
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm">
                                {o.paymentMethod} • {o.paymentStatus}
                              </span>
                            </td>
                            <td className="py-3 pl-4 font-label text-label-sm">{o.orderStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* RESTAURANTS TAB */}
          {tab === 'restaurants' && (
            <div className="flex flex-col gap-gutter-xl">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex flex-wrap gap-2">
                  {(['ALL', 'PENDING', 'APPROVED', 'SUSPENDED', 'REJECTED'] as const).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setRestFilter(status)}
                        className={`px-4 py-2 rounded-full font-label text-label-md transition-colors ${
                          restFilter === status
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>
                <input
                  type="search"
                  value={restSearch}
                  onChange={(e) => setRestSearch(e.target.value)}
                  placeholder="Search kitchens by name, area, cuisine..."
                  className="w-full sm:w-72 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Partner Kitchens ({filteredRestaurants.length})
                </h2>

                {filteredRestaurants.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant py-4">
                    No restaurants match this filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                          <th className="py-3 pr-4">Kitchen</th>
                          <th className="py-3 px-4">Area &amp; Cuisine</th>
                          <th className="py-3 px-4">Approval</th>
                          <th className="py-3 px-4">Featured</th>
                          <th className="py-3 px-4">Commission %</th>
                          <th className="py-3 pl-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                        {filteredRestaurants.map((r) => {
                          const draftComm =
                            commissionDrafts[r.id] ?? String(r.commissionRate ?? 10);
                          return (
                            <tr key={r.id}>
                              <td className="py-3 pr-4">
                                <div className="flex items-center gap-3">
                                  {r.logo ? (
                                    <SafeImage
                                      src={r.logo}
                                      alt={r.name}
                                      className="w-10 h-10 rounded-md object-cover shrink-0"
                                    />
                                  ) : (
                                    <div
                                      className="w-10 h-10 rounded-md text-white flex items-center justify-center font-headline text-title-sm shrink-0"
                                      style={{ backgroundColor: r.logoColor || '#145C42' }}
                                    >
                                      {r.initials}
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="font-title text-title-sm text-light-on-surface">
                                      {r.name}
                                    </div>
                                    <div className="font-body text-body-sm text-light-on-surface-variant">
                                      {r.phone} • {r.isOpen ? 'Open' : 'Closed'}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-light-on-surface-variant">
                                <div>{r.area}</div>
                                <div className="text-body-sm">{r.cuisine}</div>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${STATUS_BADGE[r.approvalStatus]}`}
                                >
                                  {r.approvalStatus}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => void toggleRestaurantFeatured(r.id, r.isFeatured)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-label-sm border ${
                                    r.isFeatured
                                      ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                                  }`}
                                >
                                  <Star className="w-3.5 h-3.5" />
                                  <span>{r.isFeatured ? 'Featured' : 'Standard'}</span>
                                </button>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    max={50}
                                    aria-label={`Commission rate for ${r.name}`}
                                    value={draftComm}
                                    onChange={(e) =>
                                      setCommissionDrafts((prev) => ({
                                        ...prev,
                                        [r.id]: e.target.value,
                                      }))
                                    }
                                    className="w-16 rounded-md border border-light-outline-variant bg-light-surface-container-low px-2 py-1 text-body-sm tabular-nums"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const num = Math.max(
                                        0,
                                        Math.min(50, Number(draftComm) || 0)
                                      );
                                      void updateRestaurantCommission(r.id, num);
                                    }}
                                    className="px-2.5 py-1 rounded-md bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm hover:bg-light-surface-container"
                                  >
                                    Save
                                  </button>
                                </div>
                              </td>
                              <td className="py-3 pl-4">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {r.approvalStatus !== 'APPROVED' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void updateRestaurantAdminStatus(r.id, 'APPROVED')
                                      }
                                      className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-tertiary"
                                    >
                                      {r.approvalStatus === 'SUSPENDED' ? 'Reactivate' : 'Approve'}
                                    </button>
                                  )}
                                  {r.approvalStatus === 'PENDING' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void updateRestaurantAdminStatus(r.id, 'REJECTED')
                                      }
                                      className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm"
                                    >
                                      Reject
                                    </button>
                                  )}
                                  {r.approvalStatus === 'APPROVED' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void updateRestaurantAdminStatus(r.id, 'SUSPENDED')
                                      }
                                      className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm"
                                    >
                                      Suspend
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* CUSTOMERS / USERS TAB */}
          {tab === 'customers' && (
            <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Platform Users ({filteredUsers.length})
                </h2>
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name, email, phone..."
                  className="w-full sm:w-72 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Phone &amp; Area</th>
                      <th className="py-3 px-4">Orders</th>
                      <th className="py-3 px-4">Total Spent</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 pl-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                    {filteredUsers.map((u) => {
                      const stats = customerOrderStats.get(u.id) || { count: 0, spent: 0 };
                      const isSelf = u.id === firebaseUser.uid;
                      return (
                        <tr key={u.id}>
                          <td className="py-3 pr-4">
                            <div className="font-medium text-light-on-surface">{u.fullName}</div>
                            <div className="text-body-sm text-light-on-surface-variant">
                              {u.email}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-light-on-surface-variant">
                            <div className="tabular-nums">{u.phone || '—'}</div>
                            <div className="text-body-sm">{u.selectedArea || 'Dar es Salaam'}</div>
                          </td>
                          <td className="py-3 px-4 tabular-nums">{stats.count}</td>
                          <td className="py-3 px-4 font-medium tabular-nums">
                            {formatTZS(stats.spent)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                                u.status === 'active'
                                  ? 'bg-light-success-container text-light-on-success-container'
                                  : 'bg-light-error-container text-light-on-error-container'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3 pl-4">
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() =>
                                  void updateUserStatus(
                                    u.id,
                                    u.status === 'active' ? 'suspended' : 'active'
                                  )
                                }
                                className={`px-3 py-1 rounded-full font-label text-label-sm ${
                                  u.status === 'active'
                                    ? 'bg-light-error-container text-light-on-error-container'
                                    : 'bg-light-primary text-light-on-primary'
                                }`}
                              >
                                {u.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ORDERS & LEDGER TAB */}
          {tab === 'orders' && (
            <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      'ALL',
                      'PENDING',
                      'ACCEPTED',
                      'PREPARING',
                      'READY',
                      'COMPLETED',
                      'REJECTED',
                      'CANCELLED',
                    ] as const
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-full font-label text-label-sm ${
                        orderStatusFilter === st
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order #, restaurant, customer..."
                  className="w-full sm:w-72 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 px-4">Restaurant</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Commission</th>
                      <th className="py-3 px-4">Payment &amp; Mode</th>
                      <th className="py-3 pl-4">Order Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                    {filteredOrders.map((o) => {
                      const pay = paymentByOrderId.get(o.id);
                      return (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 font-mono text-mono-md tabular-nums">
                            {o.orderNumber}
                          </td>
                          <td className="py-3 px-4">{o.restaurantName}</td>
                          <td className="py-3 px-4">
                            <div>{o.customerDetails.fullName}</div>
                            <div className="text-body-sm text-light-on-surface-variant tabular-nums">
                              {o.customerDetails.phone}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-medium tabular-nums">
                            {formatTZS(o.total)}
                          </td>
                          <td className="py-3 px-4 text-light-primary tabular-nums">
                            {formatTZS(o.commission)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-label text-label-sm">
                              {o.paymentMethod} • {o.paymentStatus}
                            </div>
                            {pay && (
                              <div className="text-body-sm text-light-on-surface-variant">
                                {pay.mode} • {pay.transactionReference}
                              </div>
                            )}
                          </td>
                          <td className="py-3 pl-4">
                            <select
                              aria-label={`Order status for ${o.orderNumber}`}
                              value={o.orderStatus}
                              onChange={(e) =>
                                void updateOrderStatus(o.id, e.target.value as OrderStatus)
                              }
                              className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-label text-label-sm"
                            >
                              {(
                                [
                                  'PENDING',
                                  'ACCEPTED',
                                  'PREPARING',
                                  'READY',
                                  'COMPLETED',
                                  'REJECTED',
                                  'CANCELLED',
                                ] as OrderStatus[]
                              ).map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CATEGORIES TAB */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <form
                onSubmit={handleSaveCategory}
                className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm">
                    {editingCatId ? 'Edit Category' : 'Add Global Category'}
                  </h2>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={resetCategoryForm}
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel edit</span>
                    </button>
                  )}
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Category Name</span>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Swahili, Grills, Seafood"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Description</span>
                  <textarea
                    rows={2}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Short category summary..."
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md"
                  />
                </label>

                <ImageUploader
                  label="Category Cover Image (Supabase platform-assets)"
                  bucket="platform-assets"
                  currentUrl={catImage}
                  currentPath={catImagePath}
                  aspectClass="h-32 w-full"
                  onUploaded={(res) => {
                    setCatImage(res.url);
                    setCatImagePath(res.path);
                  }}
                  onDeleted={() => {
                    setCatImage(IMAGES.dishSnapperPilau);
                    setCatImagePath('');
                  }}
                />

                <div className="grid grid-cols-2 gap-gutter-md items-center">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Sort Order</span>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={catSortOrder}
                      onChange={(e) => setCatSortOrder(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md tabular-nums"
                    />
                  </label>
                  <label className="flex items-center gap-2 pt-5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={catActive}
                      onChange={(e) => setCatActive(e.target.checked)}
                      className="accent-light-primary w-4 h-4"
                    />
                    <span className="font-label text-label-md">Active on homepage</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={catBusy}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingCatId ? 'Update Category' : 'Create Category'}</span>
                </button>
              </form>

              <section className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm">
                  Marketplace Categories ({categories.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {categories.map((cat) => (
                    <article
                      key={cat.id}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-low overflow-hidden flex flex-col"
                    >
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-28 object-cover"
                      />
                      <div className="p-gutter-md flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-title text-title-sm text-light-on-surface">
                              {cat.name}
                            </h3>
                            <span
                              className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                                cat.active
                                  ? 'bg-light-success-container text-light-on-success-container'
                                  : 'bg-light-surface-container text-light-on-surface-variant'
                              }`}
                            >
                              {cat.active ? 'Active' : 'Hidden'}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2 mt-1">
                            {cat.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setCatName(cat.name);
                              setCatDesc(cat.description);
                              setCatImage(cat.image);
                              setCatImagePath(cat.imagePath || '');
                              setCatSortOrder(String(cat.sortOrder ?? 10));
                              setCatActive(cat.active);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteGlobalCategory(cat.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* PROMOTIONS TAB */}
          {tab === 'promotions' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <form
                onSubmit={handleSavePromotion}
                className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-sm">
                    {editingPromoId ? 'Edit Promotion' : 'Publish Promotion'}
                  </h2>
                  {editingPromoId && (
                    <button
                      type="button"
                      onClick={resetPromoForm}
                      className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Headline</span>
                  <input
                    type="text"
                    required
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    placeholder="e.g. Family Nyama Choma Feast for 4"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Badge Text</span>
                  <input
                    type="text"
                    value={promoBadge}
                    onChange={(e) => setPromoBadge(e.target.value)}
                    placeholder="Weekend Promo • 20% OFF"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Description</span>
                  <textarea
                    rows={2}
                    value={promoDesc}
                    onChange={(e) => setPromoDesc(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md"
                  />
                </label>

                <ImageUploader
                  label="Promotional Banner (Supabase promotion-images • Max 8 MB)"
                  bucket="promotion-images"
                  currentUrl={promoImage}
                  currentPath={promoImagePath}
                  aspectClass="h-36 w-full"
                  onUploaded={(res) => {
                    setPromoImage(res.url);
                    setPromoImagePath(res.path);
                  }}
                  onDeleted={() => {
                    setPromoImage(IMAGES.heroFeast);
                    setPromoImagePath('');
                  }}
                />

                <div className="grid grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Discount Type</span>
                    <select
                      value={promoDiscountType}
                      onChange={(e) =>
                        setPromoDiscountType(e.target.value as Promotion['discountType'])
                      }
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-body-md"
                    >
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED_TZS">Fixed TZS</option>
                      <option value="FREE_DELIVERY">Free Delivery</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Discount Value</span>
                    <input
                      type="number"
                      min={0}
                      value={promoDiscountValue}
                      onChange={(e) => setPromoDiscountValue(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-body-md tabular-nums"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Featured Kitchen (optional)</span>
                  <select
                    value={promoRestaurantId}
                    onChange={(e) => setPromoRestaurantId(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-body-md"
                  >
                    <option value="">All Marketplace Kitchens</option>
                    {approvedRestaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Start Date</span>
                    <input
                      type="date"
                      value={promoStartDate}
                      onChange={(e) => setPromoStartDate(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">End Date</span>
                    <input
                      type="date"
                      value={promoEndDate}
                      onChange={(e) => setPromoEndDate(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md"
                    />
                  </label>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoActive}
                    onChange={(e) => setPromoActive(e.target.checked)}
                    className="accent-light-primary w-4 h-4"
                  />
                  <span className="font-label text-label-md">Campaign active on storefront</span>
                </label>

                <button
                  type="submit"
                  disabled={promoBusy}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>{editingPromoId ? 'Update Promotion' : 'Publish Promotion'}</span>
                </button>
              </form>

              <section className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm">
                  Active &amp; Scheduled Campaigns ({promotions.length})
                </h2>

                {promotions.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant py-4">
                    No promotional banners published yet.
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-md">
                    {promotions.map((p) => (
                      <article
                        key={p.id}
                        className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col sm:flex-row gap-gutter-md"
                      >
                        <SafeImage
                          src={p.image}
                          alt={p.title}
                          className="w-full sm:w-40 h-28 rounded-md object-cover shrink-0"
                        />
                        <div className="flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              {p.badge && (
                                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm">
                                  {p.badge}
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                                  p.active
                                    ? 'bg-light-success-container text-light-on-success-container'
                                    : 'bg-light-surface-container text-light-on-surface-variant'
                                }`}
                              >
                                {p.active ? 'Active' : 'Paused'}
                              </span>
                            </div>
                            <h3 className="font-title text-title-md text-light-on-surface mt-1">
                              {p.title}
                            </h3>
                            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                              {p.description}
                            </p>
                            <p className="font-label text-label-sm text-light-primary mt-1">
                              {p.discountType === 'PERCENTAGE'
                                ? `${p.discountValue}% off`
                                : p.discountType === 'FIXED_TZS'
                                  ? `${formatTZS(p.discountValue)} off`
                                  : 'Free Delivery'}{' '}
                              • {p.startDate} to {p.endDate}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPromoId(p.id);
                                setPromoTitle(p.title);
                                setPromoBadge(p.badge || '');
                                setPromoDesc(p.description);
                                setPromoImage(p.image);
                                setPromoImagePath(p.imagePath || '');
                                setPromoRestaurantId(p.restaurantId || '');
                                setPromoDiscountType(p.discountType);
                                setPromoDiscountValue(String(p.discountValue));
                                setPromoStartDate(p.startDate);
                                setPromoEndDate(p.endDate);
                                setPromoActive(p.active);
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void deletePromotion(p)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* PLATFORM SETTINGS TAB */}
          {tab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <form
                onSubmit={handleSaveSettings}
                className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg"
              >
                <div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    Marketplace Brand &amp; Commission Defaults
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Persisted in Firestore <code>settings/platform</code> with brand media stored in
                    Supabase <code>platform-assets</code>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Platform Name</span>
                    <input
                      type="text"
                      value={platformName}
                      onChange={(e) => setPlatformName(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Default Commission Rate (%)</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={defaultCommission}
                      onChange={(e) => setDefaultCommission(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Support Email</span>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">Support Phone</span>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums"
                    />
                  </label>
                </div>

                <ImageUploader
                  label="Platform Logo (Supabase platform-assets)"
                  bucket="platform-assets"
                  currentUrl={platformSettings.platformLogo}
                  currentPath={platformSettings.platformLogoPath}
                  aspectClass="h-28 w-28"
                  onUploaded={async (res) => {
                    await savePlatformSettings({
                      platformLogo: res.url,
                      platformLogoPath: res.path,
                    });
                  }}
                />

                <ImageUploader
                  label="Homepage Hero Banner (Supabase platform-assets)"
                  bucket="platform-assets"
                  currentUrl={platformSettings.heroBannerImage}
                  currentPath={platformSettings.heroBannerPath}
                  aspectClass="h-44 w-full"
                  onUploaded={async (res) => {
                    await savePlatformSettings({
                      heroBannerImage: res.url,
                      heroBannerPath: res.path,
                    });
                  }}
                />

                <div className="flex flex-wrap items-center gap-gutter-md">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
                  >
                    {savingSettings ? 'Saving...' : 'Save Platform Settings'}
                  </button>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeedMarketplace()}
                    className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container disabled:opacity-50"
                  >
                    <Database className="w-4 h-4" />
                    <span>{seeding ? 'Seeding...' : 'Seed / Refresh Starter Data'}</span>
                  </button>
                </div>
              </form>

              <section className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Storage &amp; Payment Providers
                </h2>

                <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm">Supabase Storage</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        serverHealth?.supabaseStorageConfigured
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-warning-container text-light-on-warning-container'
                      }`}
                    >
                      {serverHealth?.supabaseStorageConfigured ? 'Configured' : 'Needs Env Vars'}
                    </span>
                  </div>
                  {serverHealth && !serverHealth.supabaseStorageConfigured && (
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Missing: {serverHealth.missingSupabaseEnvVars.join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Payment Gateways
                  </span>
                  {(serverHealth?.paymentProviders ?? []).map((p) => (
                    <div
                      key={p.method}
                      className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-title text-title-sm block">{p.label}</span>
                        {p.missingEnvVars.length > 0 && (
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            Coming soon — configure {p.missingEnvVars.join(', ')} to enable
                          </span>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          p.mode === 'LIVE'
                            ? 'bg-light-success-container text-light-on-success-container'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                        }`}
                      >
                        {p.mode === 'LIVE' ? 'Available' : 'Coming Soon'}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-dark-charcoal text-white shadow-lg font-label text-label-md flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-light-secondary" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};
