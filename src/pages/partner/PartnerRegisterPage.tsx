import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Restaurant } from '../../types';

export const PartnerRegisterPage: React.FC = () => {
  const {
    firebaseUser,
    userProfile,
    openAuthModal,
    registerRestaurant,
    navigate,
    toast,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState(userProfile?.phone || '+255 ');
  const [email, setEmail] = useState(userProfile?.email || firebaseUser?.email || '');
  const [cuisine, setCuisine] = useState('Swahili & Seafood');
  const [area, setArea] = useState('Masaki');
  const [address, setAddress] = useState('');
  const [openingHours, setOpeningHours] = useState('09:00 – 22:30 daily');
  const [description, setDescription] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRest, setSubmittedRest] = useState<Restaurant | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await registerRestaurant({
        name,
        phone,
        email,
        cuisine,
        area,
        address,
        openingHours,
        description,
        businessName: businessName || `${name} Ltd`,
        payoutAccount: payoutAccount || `Vodacom M-Pesa • ${phone}`,
      });
      setSubmittedRest(created);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant h-20 px-page-margin flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate({ view: 'home' })}
          className="flex items-center gap-gutter-sm"
        >
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined text-[22px]">storefront</span>
          </span>
          <span className="font-headline text-title-lg text-light-primary">
            Msosi Chap Partners
          </span>
        </button>

        <div className="flex items-center gap-gutter-sm">
          {firebaseUser ? (
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-dashboard' })}
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Partner Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login', 'RESTAURANT_OWNER')}
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Owner Sign In
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto w-full px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        {!firebaseUser ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <h1 className="font-headline text-headline-md">
              Create your Restaurant Owner Account first
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-lg">
              To protect restaurant ownership and payout settings, sign up or sign in as a Restaurant Owner with Firebase Authentication before submitting your kitchen application.
            </p>
            <div className="flex flex-wrap gap-gutter-sm">
              <button
                type="button"
                onClick={() => openAuthModal('signup', 'RESTAURANT_OWNER')}
                className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Register Owner Account
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login', 'RESTAURANT_OWNER')}
                className="px-6 py-3 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
              >
                Existing Owner Sign In
              </button>
            </div>
          </div>
        ) : submittedRest ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start">
              PENDING ADMIN APPROVAL
            </span>
            <h1 className="font-headline text-headline-md">
              Application submitted for {submittedRest.name}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Your kitchen record is saved in Cloud Firestore under review. You can set up your menu, upload food photos to Supabase Storage, and customize your storefront branding right now—your kitchen goes public automatically as soon as an admin approves it.
            </p>
            <div className="flex flex-wrap gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => navigate({ view: 'partner-menu' })}
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Set Up Menu &amp; Branding
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'partner-dashboard' })}
                className="px-6 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg"
          >
            <div>
              <h1 className="font-headline text-headline-md">Register Your Kitchen</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Submit your Dar es Salaam kitchen details for administrator review.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Restaurant Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kigamboni Coast Grill"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Primary Cuisine</span>
                <input
                  type="text"
                  required
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Kitchen Phone</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Contact Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Neighborhood / Area</span>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Masaki, Mikocheni, Kariakoo..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Opening Hours</span>
                <input
                  type="text"
                  required
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Full Street Address</span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, Plot number, Dar es Salaam"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Kitchen Description</span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell customers about your specialties..."
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-2 border-t border-light-outline-variant">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Registered Business Name</span>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Optional (defaults to restaurant name)"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Payout Account (M-Pesa / Bank)</span>
                <input
                  type="text"
                  value={payoutAccount}
                  onChange={(e) => setPayoutAccount(e.target.value)}
                  placeholder="e.g. Vodacom M-Pesa • +255..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="self-start px-gutter-xl py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
            >
              {submitting ? 'Submitting Application...' : 'Submit for Admin Approval'}
            </button>
          </form>
        )}
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-dark-charcoal text-white shadow-lg font-label text-label-md"
        >
          {toast.text}
        </div>
      )}
    </div>
  );
};
