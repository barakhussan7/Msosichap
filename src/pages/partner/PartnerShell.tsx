import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';

interface PartnerShellProps {
  title: string;
  subtitle: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export const PartnerShell: React.FC<PartnerShellProps> = ({
  title,
  subtitle,
  headerRight,
  children,
}) => {
  const {
    language,
    setLanguage,
    t,
    route,
    navigate,
    firebaseUser,
    isAdmin,
    openAuthModal,
    myOwnedRestaurants,
    activePartnerRestaurant,
    setActivePartnerRestaurantId,
    orders,
    toast,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-8 flex flex-col gap-4 text-center">
          <span className="material-symbols-outlined text-[42px] text-light-primary mx-auto">
            storefront
          </span>
          <h1 className="font-headline text-headline-sm">{t.partner.signInTitle}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t.partner.signInDesc}
          </p>
          <div className="flex flex-wrap gap-2 justify-center pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('login', 'RESTAURANT_OWNER')}
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              {t.partner.signInBtn}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-register' })}
              className="px-6 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
            >
              {t.partner.applyPartner}
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="w-full py-2 text-body-sm text-light-on-surface-variant hover:text-light-primary"
            >
              {t.partner.backMarketplace}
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

  if (!activePartnerRestaurant) {
    return (
      <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-8 flex flex-col gap-4 text-center">
          <span className="material-symbols-outlined text-[42px] text-light-primary mx-auto">
            add_business
          </span>
          <h1 className="font-headline text-headline-sm">No Restaurant Registered Yet</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            You do not own a restaurant storefront yet. Register your kitchen to start accepting orders after admin review.
          </p>
          <div className="flex gap-2 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-register' })}
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Register Restaurant
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="px-6 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
            >
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = orders.filter(
    (o) =>
      o.restaurantId === activePartnerRestaurant.id &&
      ['PENDING', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.orderStatus)
  ).length;

  const navItems: {
    label: string;
    icon: string;
    view: 'partner-dashboard' | 'partner-orders' | 'partner-menu' | 'partner-branding' | 'partner-settings';
    badge?: number;
  }[] = [
    { label: t.partner.dashboard, icon: 'dashboard', view: 'partner-dashboard' },
    { label: t.partner.orders, icon: 'receipt_long', view: 'partner-orders', badge: pendingCount },
    { label: t.partner.menu, icon: 'restaurant_menu', view: 'partner-menu' },
    { label: t.partner.branding, icon: 'palette', view: 'partner-branding' },
    { label: t.partner.settings, icon: 'settings', view: 'partner-settings' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-gutter-xl">
        <button
          type="button"
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-gutter-sm text-left"
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              storefront
            </span>
          </span>
          <div>
            <span className="font-headline text-title-md text-light-primary block leading-none">
              Msosi Chap
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {t.partner.restaurantPortal}
            </span>
          </div>
        </button>

        <nav aria-label="Restaurant navigation" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = route.view === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => {
                  navigate({ view: item.view });
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-gutter-md py-2.5 rounded-md font-label text-label-lg transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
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

        <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-1">
          {activePartnerRestaurant.approvalStatus === 'APPROVED' && (
            <button
              type="button"
              onClick={() =>
                navigate({ view: 'restaurant', restaurantId: activePartnerRestaurant.id })
              }
              className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-light-primary hover:bg-light-primary-container/40 font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                open_in_new
              </span>
              <span>{t.partner.viewStorefront}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate({ view: 'partner-register' })}
            className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-md"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_business
            </span>
            <span>{t.partner.registerAnother}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'home' })}
            className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-md"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>{t.partner.marketplace}</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate({ view: 'admin', tab: 'overview' })}
              className="w-full flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>{t.partner.adminConsole}</span>
            </button>
          )}
        </div>
      </div>

      {/* Kitchen Switcher */}
      <div className="p-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
        <div className="flex items-center gap-gutter-sm">
          {activePartnerRestaurant.logo ? (
            <SafeImage
              src={activePartnerRestaurant.logo}
              alt={activePartnerRestaurant.name}
              className="w-9 h-9 rounded-md object-cover shrink-0"
            />
          ) : (
            <div
              className="w-9 h-9 rounded-md text-white flex items-center justify-center font-headline text-title-sm shrink-0"
              style={{ backgroundColor: activePartnerRestaurant.logoColor || '#145C42' }}
            >
              {activePartnerRestaurant.initials}
            </div>
          )}
          <div className="min-w-0">
            <span className="font-title text-title-sm text-light-on-surface block truncate">
              {activePartnerRestaurant.name}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant block truncate">
              {activePartnerRestaurant.approvalStatus}
            </span>
          </div>
        </div>
        {myOwnedRestaurants.length > 1 && (
          <select
            aria-label="Switch active restaurant"
            value={activePartnerRestaurant.id}
            onChange={(e) => setActivePartnerRestaurantId(e.target.value)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            {myOwnedRestaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.approvalStatus})
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface font-body">
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex-col p-gutter-lg min-h-screen sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-dark-charcoal/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] bg-light-surface-container-lowest p-gutter-lg h-full overflow-y-auto shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg lg:px-gutter-xl h-20 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant text-light-on-surface shrink-0"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-sm text-light-on-surface truncate">
                {title}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {subtitle}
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
                EN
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
                SW
              </button>
            </div>
            {headerRight}
          </div>
        </header>

        <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl">
          {activePartnerRestaurant.approvalStatus !== 'APPROVED' && (
            <div className="p-gutter-md rounded-xl bg-light-warning-container border border-light-warning/40 text-light-on-warning-container flex flex-wrap items-center justify-between gap-2">
              <span className="font-body text-body-md">
                Status: <strong>{activePartnerRestaurant.approvalStatus}</strong>. Storefronts become publicly visible on the marketplace after an administrator approves your application.
              </span>
            </div>
          )}
          {children}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-dark-charcoal text-white shadow-lg font-label text-label-md flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px] text-light-secondary" aria-hidden="true">
            check_circle
          </span>
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};
