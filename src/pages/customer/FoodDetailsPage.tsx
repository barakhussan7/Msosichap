import React, { useState } from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';

export const FoodDetailsPage: React.FC<{ dishId: string }> = ({ dishId }) => {
  const { t, products, restaurants, addToCart, navigate } = useStore();
  const product = products.find((d) => d.id === dishId);
  const restaurant = product
    ? restaurants.find((r) => r.id === product.restaurantId)
    : undefined;

  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-page-margin py-section text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-md">{t.dish.notFound}</h1>
        <button
          type="button"
          onClick={() => navigate({ view: 'explore' })}
          className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          {t.dish.browseRestaurants}
        </button>
      </div>
    );
  }

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const selectedAddons = product.addOns.filter((a) => selectedAddonIds.includes(a.id));
  const addonsPrice = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = product.price + addonsPrice;
  const lineTotal = unitPrice * quantity;

  const handleAdd = () => {
    addToCart(product, selectedAddons, specialInstructions, quantity);
    navigate({ view: 'cart' });
  };

  return (
    <div className="max-w-[1280px] mx-auto w-full px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant">
        <button type="button" onClick={() => navigate({ view: 'home' })} className="hover:text-light-primary">
          {t.dish.home}
        </button>
        <span>/</span>
        {restaurant && (
          <>
            <button
              type="button"
              onClick={() => navigate({ view: 'restaurant', restaurantId: restaurant.id })}
              className="hover:text-light-primary"
            >
              {restaurant.name}
            </button>
            <span>/</span>
          </>
        )}
        <span className="text-light-on-surface">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container aspect-[4/3]">
          <SafeImage src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>

        <div className="lg:col-span-6 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-2">
            {restaurant && (
              <span className="font-label text-label-md text-light-primary">{restaurant.name}</span>
            )}
            <h1 className="font-headline text-headline-lg text-light-on-surface">{product.name}</h1>
            <p className="font-title text-headline-sm text-light-primary tabular-nums">
              {formatTZS(product.price)}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant pt-1">
              {product.description}
            </p>
          </div>

          {product.addOns.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-gutter-md">
              <h2 className="font-title text-title-md text-light-on-surface">
                {t.dish.optionalAddons}
              </h2>
              <div className="flex flex-col gap-2">
                {product.addOns.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                        checked
                          ? 'bg-light-primary-container/30 border-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant'
                      }`}
                    >
                      <span className="flex items-center gap-3 font-body text-body-md">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="w-4 h-4 accent-light-primary"
                        />
                        <span>{addon.name}</span>
                      </span>
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        +{formatTZS(addon.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <label className="flex flex-col gap-1 border-t border-light-outline-variant pt-gutter-md">
            <span className="font-label text-label-md text-light-on-surface">
              {t.dish.specialInstructions}
            </span>
            <textarea
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder={t.dish.instructionsPlaceholder}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center gap-gutter-md pt-2">
            <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-11 h-11 flex items-center justify-center font-headline text-title-md"
              >
                -
              </button>
              <span className="w-8 text-center font-title text-title-md tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="w-11 h-11 flex items-center justify-center font-headline text-title-md"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={!product.available}
              onClick={handleAdd}
              className="flex-1 py-3.5 px-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary transition-colors tabular-nums disabled:opacity-50"
            >
              {product.available ? `${t.dish.addToCart} • ${formatTZS(lineTotal)}` : t.dish.unavailable}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
