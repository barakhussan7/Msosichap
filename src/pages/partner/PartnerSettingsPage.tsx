import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { PartnerShell } from './PartnerShell';

export const PartnerSettingsPage: React.FC = () => {
  const { activePartnerRestaurant, activePartnerPrivate, updateRestaurantSettings } = useStore();

  const [name, setName] = useState(activePartnerRestaurant?.name || '');
  const [email, setEmail] = useState(activePartnerRestaurant?.email || '');
  const [phone, setPhone] = useState(activePartnerRestaurant?.phone || '');
  const [minOrder, setMinOrder] = useState(String(activePartnerRestaurant?.minimumOrder || 10000));
  const [deliveryFee, setDeliveryFee] = useState(String(activePartnerRestaurant?.deliveryFee || 3500));
  const [prepTime, setPrepTime] = useState(activePartnerRestaurant?.prepTime || '25–35 min');
  const [prepMinutes, setPrepMinutes] = useState(String(activePartnerRestaurant?.prepMinutes || 25));

  const [businessName, setBusinessName] = useState(activePartnerPrivate?.businessName || '');
  const [payoutAccount, setPayoutAccount] = useState(activePartnerPrivate?.payoutAccount || '');
  const [notifySound, setNotifySound] = useState(activePartnerPrivate?.notifySound ?? true);
  const [notifySms, setNotifySms] = useState(activePartnerPrivate?.notifySms ?? true);

  if (!activePartnerRestaurant) return <PartnerShell title="Settings" subtitle=""><div /></PartnerShell>;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateRestaurantSettings(
      activePartnerRestaurant.id,
      {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        minimumOrder: Math.max(0, parseInt(minOrder, 10) || 0),
        deliveryFee: Math.max(0, parseInt(deliveryFee, 10) || 0),
        prepTime: prepTime.trim(),
        prepMinutes: Math.max(5, parseInt(prepMinutes, 10) || 25),
      },
      {
        businessName: businessName.trim() || `${name} Ltd`,
        payoutAccount: payoutAccount.trim() || `Vodacom M-Pesa • ${phone}`,
        notifySound,
        notifySms,
      }
    );
  };

  return (
    <PartnerShell
      title="Business Settings"
      subtitle="Configure pricing thresholds, preparation window, and isolated private payout details"
    >
      <form onSubmit={handleSave} className="max-w-3xl flex flex-col gap-gutter-xl">
        <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm">Storefront &amp; Delivery Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Display Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Kitchen Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Minimum Order (TZS)</span>
              <input
                type="number"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Own Delivery Fee (TZS)</span>
              <input
                type="number"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Display Prep Time</span>
              <input
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Estimated Minutes</span>
              <input
                type="number"
                value={prepMinutes}
                onChange={(e) => setPrepMinutes(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 tabular-nums"
              />
            </label>
          </div>
        </section>

        <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm">Private Billing &amp; Alerts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Legal Business Entity</span>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Payout Account</span>
              <input
                type="text"
                value={payoutAccount}
                onChange={(e) => setPayoutAccount(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
              />
            </label>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={notifySound}
              onChange={(e) => setNotifySound(e.target.checked)}
              className="w-4 h-4 accent-light-primary"
            />
            <span className="font-body text-body-md">Play chime when new incoming orders arrive</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={notifySms}
              onChange={(e) => setNotifySms(e.target.checked)}
              className="w-4 h-4 accent-light-primary"
            />
            <span className="font-body text-body-md">Send SMS alert on urgent customer order updates</span>
          </label>
        </section>

        <button
          type="submit"
          className="self-start px-gutter-xl py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
        >
          Save All Business Settings
        </button>
      </form>
    </PartnerShell>
  );
};
