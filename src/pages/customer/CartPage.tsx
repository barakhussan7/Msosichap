import React from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';

export const CartPage: React.FC = () => {
  const {
    t,
    cart,
    cartRestaurant,
    firebaseUser,
    openAuthModal,
    updateCartQuantity,
    removeCartItem,
    clearCart,
    navigate,
  } = useStore();

  const subtotal = cart.reduce((sum, item) => {
    const addons = item.selectedAddons.reduce((a, b) => a + b.price, 0);
    return sum + (item.basePrice + addons) * item.quantity;
  }, 0);
  const deliveryFee = cartRestaurant?.deliveryFee ?? 3500;
  const minOrder = cartRestaurant?.minimumOrder ?? 0;
  const total = subtotal + (cart.length > 0 ? deliveryFee : 0);

  if (cart.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto w-full px-page-margin py-section flex flex-col items-center text-center gap-gutter-md">
        <span className="w-16 h-16 rounded-full bg-light-surface-container flex items-center justify-center text-light-outline">
          <span className="material-symbols-outlined text-[32px]">shopping_bag</span>
        </span>
        <h1 className="font-headline text-headline-md">{t.cart.emptyTitle}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          {t.cart.emptyDesc}
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'explore' })}
          className="px-gutter-xl py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
        >
          {t.cart.exploreRestaurants}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto w-full px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t.cart.title}</h1>
          {cartRestaurant && (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.cart.orderingFrom}{' '}
              <button
                type="button"
                onClick={() => navigate({ view: 'restaurant', restaurantId: cartRestaurant.id })}
                className="text-light-primary font-medium hover:underline"
              >
                {cartRestaurant.name}
              </button>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="px-4 py-2 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md hover:opacity-90"
        >
          {t.cart.clearCart}
        </button>
      </div>

      <div className="p-gutter-md rounded-lg bg-light-secondary-container/50 border border-light-secondary/40 font-body text-body-sm text-light-on-secondary-container flex items-center gap-2">
        <span className="material-symbols-outlined text-[18px]">info</span>
        <span>
          {t.cart.singleRestRule}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-8 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant divide-y divide-light-outline-variant">
          {cart.map((item) => {
            const unitPrice =
              item.basePrice + item.selectedAddons.reduce((sum, a) => sum + a.price, 0);
            return (
              <div key={item.id} className="p-gutter-lg flex flex-col sm:flex-row gap-gutter-md justify-between">
                <div className="flex gap-gutter-md min-w-0">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-md object-cover shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <h2 className="font-headline text-title-md text-light-on-surface">{item.name}</h2>
                    {item.selectedAddons.length > 0 && (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Extras: {item.selectedAddons.map((a) => a.name).join(', ')}
                      </p>
                    )}
                    {item.specialInstructions && (
                      <p className="font-body text-body-sm text-light-primary">
                        Note: {item.specialInstructions}
                      </p>
                    )}
                    <span className="font-title text-title-sm text-light-on-surface tabular-nums pt-1">
                      {formatTZS(unitPrice)} {t.cart.each}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-gutter-md shrink-0">
                  <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateCartQuantity(item.id, -1)}
                      className="w-9 h-9 flex items-center justify-center font-headline"
                    >
                      -
                    </button>
                    <span className="w-7 text-center font-title text-title-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateCartQuantity(item.id, 1)}
                      className="w-9 h-9 flex items-center justify-center font-headline"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-title text-title-md text-light-on-surface tabular-nums min-w-[100px] text-right">
                    {formatTZS(unitPrice * item.quantity)}
                  </span>

                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeCartItem(item.id)}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-light-error hover:bg-light-error-container"
                  >
                    <span className="material-symbols-outlined text-[20px]">delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">{t.cart.orderSummary}</h2>
          <div className="flex flex-col gap-2 text-body-md">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">{t.cart.subtotal}</span>
              <span className="tabular-nums font-medium">{formatTZS(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">{t.cart.deliveryFee}</span>
              <span className="tabular-nums font-medium">{formatTZS(deliveryFee)}</span>
            </div>
            <div className="border-t border-light-outline-variant pt-2 mt-1 flex justify-between font-headline text-title-lg">
              <span>{t.cart.total}</span>
              <span className="text-light-primary tabular-nums">{formatTZS(total)}</span>
            </div>
          </div>

          {subtotal < minOrder && (
            <div className="p-3 rounded-md bg-light-warning-container text-light-on-warning-container font-body text-body-sm">
              Add {formatTZS(minOrder - subtotal)} more to reach the {formatTZS(minOrder)} minimum order for{' '}
              {cartRestaurant?.name}.
            </div>
          )}

          {!firebaseUser ? (
            <button
              type="button"
              onClick={() => openAuthModal('login', 'CUSTOMER')}
              className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
            >
              {t.cart.signInToCheckout}
            </button>
          ) : (
            <button
              type="button"
              disabled={subtotal < minOrder}
              onClick={() => navigate({ view: 'checkout' })}
              className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary disabled:opacity-50"
            >
              {t.cart.proceedToCheckout}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
