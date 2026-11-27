import React, { useRef, useState } from 'react';
import { DAR_AREAS } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    language,
    setLanguage,
    t,
    cartCount,
    firebaseUser,
    userProfile,
    isAdmin,
    orders,
    selectedArea,
    setSelectedArea,
    openAuthModal,
    pendingCartConflict,
    resolveCartConflict,
    cartRestaurant,
    restaurants,
    platformSettings,
    showToast,
    toast,
  } = useStore();

  const [areaMenuOpen, setAreaMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(
    route.view === 'explore' && route.query ? route.query : ''
  );
  const secretAdminClicksRef = useRef<{ count: number; lastClickAt: number }>({
    count: 0,
    lastClickAt: 0,
  });

  const activeOrder = orders.find(
    (o) =>
      o.customerId === firebaseUser?.uid &&
      o.orderStatus !== 'COMPLETED' &&
      o.orderStatus !== 'REJECTED' &&
      o.orderStatus !== 'CANCELLED'
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ view: 'explore', query: searchValue.trim() });
  };

  const handleHiddenAdminIconClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    const now = Date.now();
    const withinWindow = now - secretAdminClicksRef.current.lastClickAt <= 3000;
    const nextCount = withinWindow ? secretAdminClicksRef.current.count + 1 : 1;
    secretAdminClicksRef.current = { count: nextCount, lastClickAt: now };

    if (nextCount >= 5) {
      e.stopPropagation();
      secretAdminClicksRef.current = { count: 0, lastClickAt: 0 };
      showToast('Admin portal unlocked', 'info');
      navigate({ view: 'admin', tab: 'overview' });
      if (!firebaseUser) {
        openAuthModal('login', 'ADMIN');
      }
    }
  };

  const conflictNewRestaurant = pendingCartConflict
    ? restaurants.find((r) => r.id === pendingCartConflict.product.restaurantId)
    : undefined;

  const userInitials = (
    userProfile?.fullName ||
    firebaseUser?.displayName ||
    firebaseUser?.email ||
    'MC'
  )
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      {/* Shared Customer Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-md lg:gap-gutter-lg">
          {/* Brand + Location */}
          <div className="flex items-center gap-gutter-md lg:gap-gutter-lg shrink-0">
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md whitespace-nowrap shrink-0"
            >
              <span
                onClick={handleHiddenAdminIconClick}
                className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary text-light-on-primary overflow-hidden"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  restaurant
                </span>
              </span>
              <span className="font-headline text-title-lg text-light-primary tracking-tight">
                {platformSettings.platformName || 'Msosi Chap'}
              </span>
            </button>

            <div className="relative hidden xl:block">
              <button
                type="button"
                onClick={() => setAreaMenuOpen((o) => !o)}
                aria-expanded={areaMenuOpen}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                  location_on
                </span>
                <span className="font-label text-label-md">{selectedArea}</span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {areaMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setAreaMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 mt-2 w-64 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg py-1.5 z-30">
                    {DAR_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => {
                          void setSelectedArea(area);
                          setAreaMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 font-body text-body-md flex items-center justify-between hover:bg-light-surface-container-low ${
                          selectedArea === area
                            ? 'text-light-primary font-medium bg-light-primary-container/30'
                            : 'text-light-on-surface'
                        }`}
                      >
                        <span>{area}</span>
                        {selectedArea === area && (
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            check
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden sm:block">
            <label className="relative flex items-center w-full">
              <span
                className="material-symbols-outlined absolute left-3.5 text-[20px] text-light-outline pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                aria-label={t.nav.searchPlaceholder}
                className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>
          </form>

          {/* Navigation + Language + Auth + Cart */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <nav className="hidden md:flex items-center gap-5 mr-1 font-label text-label-md text-light-on-surface-variant">
              <button
                type="button"
                onClick={() => navigate({ view: 'explore' })}
                className={`hover:text-light-primary transition-colors whitespace-nowrap shrink-0 ${
                  route.view === 'explore' ? 'text-light-primary' : ''
                }`}
              >
                {t.nav.explore}
              </button>
              {activeOrder && (
                <button
                  type="button"
                  onClick={() => navigate({ view: 'tracking', orderId: activeOrder.id })}
                  className={`hover:text-light-primary transition-colors whitespace-nowrap shrink-0 ${
                    route.view === 'tracking' ? 'text-light-primary' : ''
                  }`}
                >
                  {t.nav.trackOrder}
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  navigate({
                    view:
                      userProfile?.role === 'RESTAURANT_OWNER' || isAdmin
                        ? 'partner-dashboard'
                        : 'partner-register',
                  })
                }
                className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0"
              >
                {userProfile?.role === 'RESTAURANT_OWNER'
                  ? t.nav.restaurantPortal
                  : t.nav.forRestaurants}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate({ view: 'admin', tab: 'overview' })}
                  className="text-light-primary font-semibold hover:underline whitespace-nowrap shrink-0"
                >
                  {t.nav.admin}
                </button>
              )}
            </nav>

            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors shrink-0">
              <span
                className="material-symbols-outlined text-[17px] text-light-primary"
                aria-hidden="true"
              >
                language
              </span>
              <select
                aria-label={t.nav.languageLabel}
                value={language}
                onChange={(e) => setLanguage(e.target.value === 'sw' ? 'sw' : 'en')}
                className="bg-transparent font-label text-label-md text-light-on-surface focus:outline-none cursor-pointer pr-1"
              >
                <option value="en">{t.nav.english}</option>
                <option value="sw">{t.nav.kiswahili}</option>
              </select>
            </label>

            {firebaseUser ? (
              <button
                type="button"
                onClick={() => navigate({ view: 'account' })}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                  route.view === 'account'
                    ? 'bg-light-primary-container border-light-primary text-light-on-primary-container'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                {userProfile?.profileImage ? (
                  <SafeImage
                    src={userProfile.profileImage}
                    alt={userProfile.fullName}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary text-label-sm font-label flex items-center justify-center">
                    {userInitials}
                  </span>
                )}
                <span className="font-label text-label-md hidden sm:inline">
                  {(userProfile?.fullName || firebaseUser.displayName || 'Account').split(' ')[0]}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login', 'CUSTOMER')}
                  className="px-gutter-md py-2.5 rounded-full text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {t.nav.logIn}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup', 'CUSTOMER')}
                  className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-tertiary transition-colors whitespace-nowrap shrink-0"
                >
                  {t.nav.signUp}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => navigate({ view: 'cart' })}
              aria-label={`Shopping cart with ${cartCount} items`}
              className={`relative inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors shrink-0 ${
                route.view === 'cart'
                  ? 'bg-light-primary-container border-light-primary text-light-on-primary-container'
                  : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      {/* Shared Customer Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto">
        <div className="max-w-[1280px] mx-auto px-page-margin py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                restaurant
              </span>
            </span>
            <span className="font-headline text-title-md text-light-primary">
              {platformSettings.platformName || 'Msosi Chap'}
            </span>
            <span className="text-light-on-surface-variant font-body text-body-sm ml-gutter-sm">
              {t.footer.tagline} • {platformSettings.contactPhone}
            </span>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-gutter-lg font-label text-label-md text-light-on-surface-variant"
          >
            <button
              type="button"
              onClick={() => navigate({ view: 'explore' })}
              className="hover:text-light-primary transition-colors"
            >
              {t.footer.exploreKitchens}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-register' })}
              className="hover:text-light-primary transition-colors"
            >
              {t.footer.partnerWithUs}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-dashboard' })}
              className="hover:text-light-primary transition-colors"
            >
              {t.footer.restaurantPortal}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate({ view: 'admin', tab: 'overview' })}
                className="hover:text-light-primary transition-colors"
              >
                {t.footer.adminConsole}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate({ view: 'account' })}
              className="hover:text-light-primary transition-colors"
            >
              {t.footer.myAccount}
            </button>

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
          </nav>
        </div>
      </footer>

      {/* Single-Restaurant Cart Conflict Modal */}
      {pendingCartConflict && (
        <div
          className="fixed inset-0 z-50 bg-dark-charcoal/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="conflict-modal-title"
        >
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant shadow-xl max-w-md w-full p-gutter-xl flex flex-col gap-gutter-md">
            <h2 id="conflict-modal-title" className="font-headline text-headline-sm text-light-on-surface">
              Start a new order?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Your cart currently has items from{' '}
              <strong className="text-light-on-surface">{cartRestaurant?.name}</strong>. Each Msosi
              Chap order belongs to a single restaurant. Replace your cart with{' '}
              <strong className="text-light-on-surface">{conflictNewRestaurant?.name}</strong>?
            </p>
            <div className="flex items-center gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => resolveCartConflict(false)}
                className="flex-1 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container"
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={() => resolveCartConflict(true)}
                className="flex-1 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
              >
                Start New Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-dark-charcoal text-white shadow-lg font-label text-label-md flex items-center gap-2 max-w-md"
        >
          <span className="material-symbols-outlined text-[18px] text-light-secondary shrink-0" aria-hidden="true">
            {toast.tone === 'warning' || toast.tone === 'error'
              ? 'warning'
              : toast.tone === 'info'
              ? 'info'
              : 'check_circle'}
          </span>
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};
