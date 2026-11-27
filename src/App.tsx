/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthModal } from './components/AuthModal';
import { CustomerLayout } from './components/CustomerChrome';
import { HomePage } from './pages/customer/HomePage';
import { DiscoveryPage } from './pages/customer/DiscoveryPage';
import { StorefrontPage } from './pages/customer/StorefrontPage';
import { FoodDetailsPage } from './pages/customer/FoodDetailsPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';
import { AccountPage } from './pages/customer/AccountPage';
import { PartnerRegisterPage } from './pages/partner/PartnerRegisterPage';
import { PartnerDashboardPage } from './pages/partner/PartnerDashboardPage';
import { PartnerOrdersPage } from './pages/partner/PartnerOrdersPage';
import { PartnerMenuPage } from './pages/partner/PartnerMenuPage';
import { PartnerBrandingPage } from './pages/partner/PartnerBrandingPage';
import { PartnerSettingsPage } from './pages/partner/PartnerSettingsPage';
import { AdminPortalPage } from './pages/admin/AdminPortalPage';

const AppRouter: React.FC = () => {
  const { route, activePartnerRestaurant } = useStore();

  switch (route.view) {
    case 'home':
      return (
        <CustomerLayout>
          <HomePage />
        </CustomerLayout>
      );
    case 'explore':
      return (
        <CustomerLayout>
          <DiscoveryPage
            key={`${route.category ?? 'all'}-${route.query ?? ''}`}
            initialCategory={route.category}
            initialQuery={route.query}
          />
        </CustomerLayout>
      );
    case 'restaurant':
      return (
        <CustomerLayout>
          <StorefrontPage key={route.restaurantId} restaurantId={route.restaurantId} />
        </CustomerLayout>
      );
    case 'dish':
      return (
        <CustomerLayout>
          <FoodDetailsPage key={route.dishId} dishId={route.dishId} />
        </CustomerLayout>
      );
    case 'cart':
      return (
        <CustomerLayout>
          <CartPage />
        </CustomerLayout>
      );
    case 'checkout':
      return (
        <CustomerLayout>
          <CheckoutPage />
        </CustomerLayout>
      );
    case 'tracking':
      return (
        <CustomerLayout>
          <OrderTrackingPage key={route.orderId} orderId={route.orderId} />
        </CustomerLayout>
      );
    case 'account':
      return (
        <CustomerLayout>
          <AccountPage />
        </CustomerLayout>
      );
    case 'partner-register':
      return <PartnerRegisterPage />;
    case 'partner-dashboard':
      return <PartnerDashboardPage />;
    case 'partner-orders':
      return <PartnerOrdersPage />;
    case 'partner-menu':
      return <PartnerMenuPage />;
    case 'partner-branding':
      return <PartnerBrandingPage key={activePartnerRestaurant?.id ?? 'none'} />;
    case 'partner-settings':
      return <PartnerSettingsPage key={activePartnerRestaurant?.id ?? 'none'} />;
    case 'admin':
      return <AdminPortalPage key={route.tab ?? 'overview'} initialTab={route.tab} />;
    default:
      return (
        <CustomerLayout>
          <HomePage />
        </CustomerLayout>
      );
  }
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
      <AuthModal />
    </StoreProvider>
  );
}
