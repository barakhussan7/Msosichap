import React, { useMemo, useState } from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { PriceTier } from '../../types';

export const DiscoveryPage: React.FC<{ initialCategory?: string; initialQuery?: string }> = ({
  initialCategory = '',
  initialQuery = '',
}) => {
  const { t, restaurants, products, categories, navigate } = useStore();

  const [queryText, setQueryText] = useState(initialQuery);
  const [selectedCuisine, setSelectedCuisine] = useState(initialCategory);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [priceTier, setPriceTier] = useState<PriceTier | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'delivery'>('popular');

  const approvedRestaurants = useMemo(
    () => restaurants.filter((r) => r.approvalStatus === 'APPROVED'),
    [restaurants]
  );

  const filteredRestaurants = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return approvedRestaurants
      .filter((r) => {
        if (openNowOnly && !r.isOpen) return false;
        if (priceTier !== 'ALL' && r.priceTier !== priceTier) return false;
        if (
          selectedCuisine &&
          !r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase()) &&
          !r.description.toLowerCase().includes(selectedCuisine.toLowerCase())
        ) {
          const hasMatchingDish = products.some(
            (p) =>
              p.restaurantId === r.id &&
              (p.categoryName.toLowerCase().includes(selectedCuisine.toLowerCase()) ||
                p.name.toLowerCase().includes(selectedCuisine.toLowerCase()))
          );
          if (!hasMatchingDish) return false;
        }
        if (q) {
          const inRest =
            r.name.toLowerCase().includes(q) ||
            r.cuisine.toLowerCase().includes(q) ||
            r.area.toLowerCase().includes(q);
          const inDish = products.some(
            (p) =>
              p.restaurantId === r.id &&
              (p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
          );
          if (!inRest && !inDish) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'delivery') return a.deliveryFee - b.deliveryFee;
        return b.ratingCount - a.ratingCount;
      });
  }, [approvedRestaurants, products, queryText, selectedCuisine, openNowOnly, priceTier, sortBy]);

  return (
    <div className="max-w-[1280px] mx-auto w-full px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {t.explore.title}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {filteredRestaurants.length} {t.explore.availableSuffix}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
          />
          <select
            aria-label="Sort restaurants"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md focus:border-light-primary focus:outline-none"
          >
            <option value="popular">{t.explore.sortPopular}</option>
            <option value="rating">{t.explore.sortRating}</option>
            <option value="delivery">{t.explore.sortDelivery}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-3 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-light-on-surface">{t.explore.filters}</h2>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSelectedCuisine('');
                setOpenNowOnly(false);
                setPriceTier('ALL');
              }}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              {t.explore.reset}
            </button>
          </div>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-label text-label-md text-light-on-surface">{t.explore.openNowOnly}</span>
            <input
              type="checkbox"
              checked={openNowOnly}
              onChange={(e) => setOpenNowOnly(e.target.checked)}
              className="w-4 h-4 accent-light-primary"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface">{t.explore.cravingCategory}</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCuisine('')}
                className={`px-3 py-1 rounded-full border font-label text-label-sm ${
                  selectedCuisine === ''
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                }`}
              >
                {t.explore.all}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCuisine(cat.name)}
                  className={`px-3 py-1 rounded-full border font-label text-label-sm ${
                    selectedCuisine.toLowerCase() === cat.name.toLowerCase()
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface">{t.explore.priceTier}</span>
            <div className="grid grid-cols-4 gap-1.5">
              {(['ALL', '$', '$$', '$$$'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setPriceTier(tier)}
                  className={`py-1.5 rounded-md border font-label text-label-sm ${
                    priceTier === tier
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  {tier === 'ALL' ? t.explore.any : tier}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <section className="lg:col-span-9">
          {filteredRestaurants.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-[40px] text-light-outline">
                search_off
              </span>
              <h2 className="font-headline text-headline-sm">{t.explore.noMatches}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t.explore.tryClearing}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
              {filteredRestaurants.map((rest) => (
                <article
                  key={rest.id}
                  onClick={() => navigate({ view: 'restaurant', restaurantId: rest.id })}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col hover:border-light-primary hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="relative h-44 bg-light-surface-container">
                    <SafeImage
                      src={rest.coverImage}
                      alt={rest.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        rest.isOpen
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {rest.isOpen ? t.home.open : t.home.closed}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-headline text-title-md text-light-on-surface">
                        {rest.name}
                      </h3>
                      <span className="font-label text-label-sm text-light-primary tabular-nums shrink-0">
                        ★ {rest.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {rest.cuisine} • {rest.area} • {rest.priceTier}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums pt-1">
                      {rest.prepTime} • {t.home.delivery} {formatTZS(rest.deliveryFee)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
