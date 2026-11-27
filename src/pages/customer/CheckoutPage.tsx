import React, { useState } from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { PaymentMethodCode } from '../../types';

const PAYMENT_OPTIONS: Array<{
  code: PaymentMethodCode;
  label: string;
  desc: string;
}> = [
  { code: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', desc: 'Pay the restaurant courier upon arrival' },
  { code: 'M_PESA', label: 'M-Pesa (Vodacom Tanzania)', desc: 'Mobile money USSD push & transaction verification' },
  { code: 'MIXX_BY_YAS', label: 'Mixx by Yas', desc: 'Instant Yas mobile wallet payment' },
  { code: 'AIRTEL_MONEY', label: 'Airtel Money', desc: 'Airtel Tanzania mobile payment' },
  { code: 'CARD', label: 'Debit / Credit Card', desc: 'Visa or Mastercard online checkout' },
];

export const CheckoutPage: React.FC = () => {
  const {
    t,
    language,
    cart,
    cartRestaurant,
    firebaseUser,
    userProfile,
    serverHealth,
    openAuthModal,
    placeOrder,
    verifyPayment,
    navigate,
    showToast,
  } = useStore();

  const defaultAddr =
    userProfile?.savedAddresses?.find((a) => a.isDefault)?.address ||
    userProfile?.savedAddresses?.[0]?.address ||
    '';

  const [fullName, setFullName] = useState(
    userProfile?.fullName || firebaseUser?.displayName || ''
  );
  const [phone, setPhone] = useState(userProfile?.phone || '+255 ');
  const [deliveryAddress, setDeliveryAddress] = useState(defaultAddr);
  const [locationInstructions, setLocationInstructions] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodCode>('CASH_ON_DELIVERY');
  const [comingSoonNotice, setComingSoonNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Explicit verification modal state for online payments (no faked instant PAID status)
  const [pendingPayment, setPendingPayment] = useState<{
    orderId: string;
    paymentId: string;
    mode: 'LIVE' | 'SANDBOX';
    instructions: string;
  } | null>(null);
  const [txRef, setTxRef] = useState('');

  if (!firebaseUser) {
    return (
      <div className="max-w-[1280px] mx-auto px-page-margin py-section text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-md">{t.checkout.signInTitle}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t.checkout.signInDesc}
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login', 'CUSTOMER')}
          className="px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          {t.checkout.signInBtn}
        </button>
      </div>
    );
  }

  if (cart.length === 0 && !pendingPayment) {
    return (
      <div className="max-w-[1280px] mx-auto px-page-margin py-section text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-md">{t.checkout.emptyTitle}</h1>
        <button
          type="button"
          onClick={() => navigate({ view: 'explore' })}
          className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          {t.checkout.browseRestaurants}
        </button>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => {
    const addons = item.selectedAddons.reduce((a, b) => a + b.price, 0);
    return sum + (item.basePrice + addons) * item.quantity;
  }, 0);
  const deliveryFee = cartRestaurant?.deliveryFee ?? 3500;
  const total = subtotal + deliveryFee;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await placeOrder({
        fullName: fullName.trim(),
        phone: phone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        locationInstructions: locationInstructions.trim(),
        notes: orderNotes.trim(),
        paymentMethod,
      });
      if (!result) return;

      if (paymentMethod === 'CASH_ON_DELIVERY') {
        navigate({ view: 'tracking', orderId: result.orderId });
      } else {
        setPendingPayment(result);
        setTxRef(result.mode === 'SANDBOX' ? `SBX-CONF-${Date.now().toString().slice(-6)}` : '');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Checkout failed';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPayment = async (outcome: 'VERIFIED' | 'FAILED') => {
    if (!pendingPayment) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await verifyPayment({
        paymentId: pendingPayment.paymentId,
        orderId: pendingPayment.orderId,
        transactionReference: txRef,
        outcome,
      });
      navigate({ view: 'tracking', orderId: pendingPayment.orderId });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification error');
    } finally {
      setSubmitting(false);
    }
  };

  if (pendingPayment) {
    return (
      <div className="max-w-xl mx-auto w-full px-page-margin py-section">
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              Complete Payment Verification
            </h1>
            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {pendingPayment.mode} MODE
            </span>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant">
            {pendingPayment.instructions}
          </p>

          {errorMsg && (
            <div className="p-3 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {errorMsg}
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">
              {pendingPayment.mode === 'SANDBOX'
                ? 'Sandbox Confirmation Reference'
                : 'Mobile Money / Transaction Reference'}
            </span>
            <input
              type="text"
              required
              minLength={6}
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              placeholder="Enter confirmation reference (e.g. MPESA88219)"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-mono text-mono-md focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap gap-gutter-sm">
            {pendingPayment.mode === 'SANDBOX' ? (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleVerifyPayment('VERIFIED')}
                className="flex-1 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
              >
                {submitting ? 'Verifying...' : 'Confirm Sandbox Payment'}
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => navigate({ view: 'tracking', orderId: pendingPayment.orderId })}
                className="flex-1 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
              >
                Track Order (Awaiting Provider Webhook)
              </button>
            )}
            <button
              type="button"
              disabled={submitting}
              onClick={() => navigate({ view: 'tracking', orderId: pendingPayment.orderId })}
              className="px-5 py-3 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md"
            >
              Verify Later on Tracking Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto w-full px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t.checkout.title}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t.checkout.deliveryPaymentFor} {cartRestaurant?.name}
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-md">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {t.checkout.deliveryInfo}
            </h2>

            {(userProfile?.savedAddresses?.length || 0) > 0 && (
              <div className="flex flex-wrap gap-2">
                {userProfile?.savedAddresses?.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setDeliveryAddress(a.address)}
                    className={`px-3 py-1.5 rounded-full border font-label text-label-sm ${
                      deliveryAddress === a.address
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">{t.checkout.recipientName}</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">{t.checkout.phone}</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">{t.checkout.streetAddress}</span>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="e.g. Plot 42, Chole Road, Masaki, Dar es Salaam"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">{t.checkout.landmark}</span>
              <input
                type="text"
                value={locationInstructions}
                onChange={(e) => setLocationInstructions(e.target.value)}
                placeholder="e.g. Green gate opposite Slipway entrance"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">{t.checkout.kitchenNotes}</span>
              <textarea
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Any allergy notes or cutlery preferences..."
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          </section>

          <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              {t.checkout.paymentMethod}
            </h2>

            {comingSoonNotice && (
              <div
                role="status"
                className="p-3.5 rounded-lg bg-light-secondary-container/60 border border-light-secondary text-light-on-secondary-container font-body text-body-sm"
              >
                {comingSoonNotice}
              </div>
            )}

            <div className="flex flex-col gap-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const providerMeta = serverHealth?.paymentProviders.find((p) => p.method === opt.code);
                const isLive = opt.code === 'CASH_ON_DELIVERY' || providerMeta?.mode === 'LIVE';
                const selected = paymentMethod === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      if (!isLive) {
                        setComingSoonNotice(
                          language === 'sw'
                            ? `${opt.label} inakuja hivi karibuni — API ya malipo bado haijaunganishwa. Tafadhali tumia Malipo Wakati wa Kupokea (Cash on Delivery) kwa sasa.`
                            : `${opt.label} is coming soon — our payment API integration is not live yet. Please use Cash on Delivery for now.`
                        );
                        showToast(`${opt.label} — ${t.checkout.comingSoon}`, 'info');
                        return;
                      }
                      setComingSoonNotice(null);
                      setPaymentMethod(opt.code);
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border flex items-center justify-between gap-3 transition-colors ${
                      selected
                        ? 'bg-light-primary-container/30 border-light-primary'
                        : isLive
                        ? 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/50'
                        : 'bg-light-surface-container-low/70 border-light-outline-variant/80 hover:border-light-secondary'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'border-light-primary bg-light-primary'
                            : 'border-light-outline bg-white'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                      <div>
                        <span className="font-title text-title-sm text-light-on-surface block">
                          {opt.code === 'CASH_ON_DELIVERY' && language === 'sw'
                            ? 'Malipo Wakati wa Kupokea (Cash on Delivery)'
                            : opt.label}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {isLive
                            ? opt.code === 'CASH_ON_DELIVERY' && language === 'sw'
                              ? 'Lipa kwa mleta chakula ukipokea oda yako'
                              : opt.desc
                            : t.checkout.comingSoonShort}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                        isLive
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {isLive ? t.checkout.available : t.checkout.comingSoon}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md sticky top-24">
          <h2 className="font-headline text-headline-sm text-light-on-surface">{t.checkout.orderSummary}</h2>
          <div className="divide-y divide-light-outline-variant max-h-72 overflow-y-auto">
            {cart.map((c) => {
              const unit = c.basePrice + c.selectedAddons.reduce((s, a) => s + a.price, 0);
              return (
                <div key={c.id} className="py-2.5 flex justify-between gap-2 text-body-sm">
                  <span>
                    {c.quantity}x {c.name}
                    {c.selectedAddons.length > 0 && ` (+${c.selectedAddons.length} extras)`}
                  </span>
                  <span className="tabular-nums font-medium shrink-0">
                    {formatTZS(unit * c.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2 text-body-md">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">{t.checkout.estSubtotal}</span>
              <span className="tabular-nums">{formatTZS(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">{t.cart.deliveryFee}</span>
              <span className="tabular-nums">{formatTZS(deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-headline text-title-lg pt-2 border-t border-light-outline-variant">
              <span>{t.checkout.totalPayable}</span>
              <span className="text-light-primary tabular-nums">{formatTZS(total)}</span>
            </div>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant">
            {t.checkout.verifiedNote}
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
          >
            {submitting ? t.checkout.submitting : t.checkout.placeOrder}
          </button>
        </aside>
      </form>
    </div>
  );
};
