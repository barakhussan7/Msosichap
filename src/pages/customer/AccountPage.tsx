import React, { useState } from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { ImageUploader } from '../../components/ImageUploader';

export const AccountPage: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    firebaseUser,
    userProfile,
    isAdmin,
    orders,
    restaurants,
    openAuthModal,
    updateCustomerProfile,
    addSavedAddress,
    setDefaultAddress,
    toggleFavouriteRestaurant,
    reorderPastOrder,
    logout,
    navigate,
  } = useStore();

  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');

  if (!firebaseUser || !userProfile) {
    return (
      <div className="max-w-[1280px] mx-auto px-page-margin py-section text-center flex flex-col items-center gap-gutter-md">
        <span className="material-symbols-outlined text-[48px] text-light-primary">
          account_circle
        </span>
        <h1 className="font-headline text-headline-md">{t.account.signInTitle}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          {t.account.signInDesc}
        </p>
        <div className="flex gap-gutter-sm">
          <button
            type="button"
            onClick={() => openAuthModal('login', 'CUSTOMER')}
            className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            {t.account.signIn}
          </button>
          <button
            type="button"
            onClick={() => openAuthModal('signup', 'CUSTOMER')}
            className="px-6 py-3 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
          >
            {t.account.createAccount}
          </button>
        </div>
      </div>
    );
  }

  const myOrders = orders.filter((o) => o.customerId === firebaseUser.uid);
  const favRestaurants = restaurants.filter((r) =>
    (userProfile.favouriteRestaurantIds || []).includes(r.id)
  );
  const addresses = userProfile.savedAddresses || [];

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCustomerProfile({
      fullName: fullName.trim() || userProfile.fullName,
      phone: phone.trim(),
    });
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newAddress.trim()) return;
    await addSavedAddress(newLabel, newAddress);
    setNewLabel('');
    setNewAddress('');
  };

  return (
    <div className="max-w-[1280px] mx-auto w-full px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          {userProfile.profileImage ? (
            <SafeImage
              src={userProfile.profileImage}
              alt={userProfile.fullName}
              className="w-16 h-16 rounded-full object-cover border border-light-outline-variant"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary font-headline text-headline-sm flex items-center justify-center">
              {userProfile.fullName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {userProfile.fullName}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {userProfile.email} • Role: <span className="font-label text-light-primary">{userProfile.role}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {(userProfile.role === 'RESTAURANT_OWNER' || isAdmin) && (
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-dashboard' })}
              className="px-4 py-2 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md"
            >
              {t.account.openPartner}
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate({ view: 'admin', tab: 'overview' })}
              className="px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md"
            >
              {t.account.openAdmin}
            </button>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="px-4 py-2 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md"
          >
            {t.account.logOut}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Profile Info, Language & Avatar Upload */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm">{t.account.languagePreference}</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t.account.languageHint}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`py-2.5 px-4 rounded-lg border font-label text-label-md transition-colors ${
                  language === 'en'
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('sw')}
                className={`py-2.5 px-4 rounded-lg border font-label text-label-md transition-colors ${
                  language === 'sw'
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                Kiswahili
              </button>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm">{t.account.personalDetails}</h2>
            <ImageUploader
              label="Profile Photo (Private Supabase Storage • Max 3 MB)"
              bucket="customer-avatars"
              currentUrl={userProfile.profileImage}
              currentPath={userProfile.profileImagePath}
              aspectClass="h-32 w-32 rounded-full"
              onUploaded={async (res) => {
                await updateCustomerProfile({
                  profileImage: res.url,
                  profileImagePath: res.path,
                });
              }}
              onDeleted={async () => {
                await updateCustomerProfile({
                  profileImage: '',
                  profileImagePath: '',
                });
              }}
            />

            <form onSubmit={handleProfileSave} className="flex flex-col gap-gutter-md pt-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">{t.account.fullName}</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">{t.account.phone}</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="self-start px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
              >
                {t.account.saveChanges}
              </button>
            </form>
          </section>

          {/* Saved Addresses */}
          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm">{t.account.savedAddresses}</h2>
            {addresses.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {t.account.noAddresses}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-title text-title-sm block">{addr.label}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {addr.address}
                      </span>
                    </div>
                    {addr.isDefault ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                        {t.account.defaultBadge}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void setDefaultAddress(addr.id)}
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        {t.account.setDefault}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              <input
                type="text"
                placeholder="Label (e.g. Home • Masaki)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-sm"
              />
              <input
                type="text"
                placeholder="Street / Plot / Area"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-sm"
              />
              <button
                type="submit"
                className="self-start px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container"
              >
                {t.account.addAddress}
              </button>
            </form>
          </section>
        </div>

        {/* Order History & Saved Kitchens */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm">
              {t.account.orderHistory} ({myOrders.length})
            </h2>
            {myOrders.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t.account.noOrders}
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {myOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-gutter-md rounded-lg border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-mono-md text-light-primary">
                          {order.orderNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-light-surface-container font-label text-label-sm">
                          {order.orderStatus}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md">{order.restaurantName}</h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {order.items.length} item(s) • {formatTZS(order.total)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'tracking', orderId: order.id })}
                        className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
                      >
                        {t.account.track}
                      </button>
                      <button
                        type="button"
                        onClick={() => reorderPastOrder(order)}
                        className="px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm"
                      >
                        {t.account.reorder}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm">
              {t.account.favKitchens} ({favRestaurants.length})
            </h2>
            {favRestaurants.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t.account.noFavs}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {favRestaurants.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-lg border border-light-outline-variant flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'restaurant', restaurantId: r.id })}
                      className="text-left min-w-0"
                    >
                      <span className="font-title text-title-sm block truncate">{r.name}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant block truncate">
                        {r.cuisine}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleFavouriteRestaurant(r.id)}
                      className="text-light-error font-label text-label-sm shrink-0"
                    >
                      {t.account.remove}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
