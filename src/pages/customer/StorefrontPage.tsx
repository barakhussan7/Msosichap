import React, { useMemo, useState } from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';

export const StorefrontPage: React.FC<{ restaurantId: string }> = ({ restaurantId }) => {
  const {
    t,
    restaurants,
    products,
    reviews,
    userProfile,
    toggleFavouriteRestaurant,
    addToCart,
    navigate,
  } = useStore();

  const restaurant = restaurants.find((r) => r.id === restaurantId);
  const restaurantProducts = useMemo(
    () => products.filter((p) => p.restaurantId === restaurantId),
    [products, restaurantId]
  );
  const restaurantReviews = useMemo(
    () => reviews.filter((r) => r.restaurantId === restaurantId),
    [reviews, restaurantId]
  );

  const menuCategories = useMemo(() => {
    const names = Array.from(new Set(restaurantProducts.map((p) => p.categoryName).filter(Boolean)));
    return ['All', ...names];
  }, [restaurantProducts]);

  const [activeCategory, setActiveCategory] = useState('All');
  const [menuSearch, setMenuSearch] = useState('');

  if (!restaurant) {
    return (
      <div className="max-w-[1280px] mx-auto px-page-margin py-section text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-md">{t.storefront.notFound}</h1>
        <button
          type="button"
          onClick={() => navigate({ view: 'explore' })}
          className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          {t.storefront.backDiscovery}
        </button>
      </div>
    );
  }

  const isFavourite = (userProfile?.favouriteRestaurantIds || []).includes(restaurant.id);

  const visibleProducts = restaurantProducts.filter((p) => {
    if (activeCategory !== 'All' && p.categoryName !== activeCategory) return false;
    if (menuSearch.trim()) {
      const q = menuSearch.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="flex flex-col pb-section">
      {/* Cover Banner */}
      <div className="max-w-[1280px] mx-auto w-full px-page-margin pt-gutter-lg">
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden">
          <div className="relative h-56 sm:h-72 bg-light-surface-container">
            <SafeImage
              src={restaurant.coverImage}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <button
                type="button"
                onClick={() => navigate({ view: 'explore' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-lowest/95 text-light-on-surface font-label text-label-md shadow-sm hover:bg-white"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>{t.storefront.allRestaurants}</span>
              </button>
            </div>
          </div>

          <div className="p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
            <div className="flex items-start gap-gutter-md">
              {restaurant.logo ? (
                <SafeImage
                  src={restaurant.logo}
                  alt={restaurant.name}
                  className="w-16 h-16 rounded-xl object-cover border border-light-outline-variant shrink-0"
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-xl text-white font-headline text-headline-sm flex items-center justify-center shrink-0"
                  style={{ backgroundColor: restaurant.logoColor || '#145C42' }}
                >
                  {restaurant.initials}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    {restaurant.name}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      restaurant.isOpen
                        ? 'bg-light-success-container text-light-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {restaurant.isOpen ? t.storefront.openNow : t.storefront.closed}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
                  {restaurant.description}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-body-sm text-light-on-surface-variant pt-1">
                  <span className="text-light-primary font-medium tabular-nums">
                    ★ {restaurant.rating.toFixed(1)} ({restaurant.ratingCount + restaurantReviews.length} {t.storefront.reviews})
                  </span>
                  <span>{restaurant.openingHours}</span>
                  <span>{restaurant.address}</span>
                  <a href={`tel:${restaurant.phone}`} className="text-light-primary hover:underline tabular-nums">
                    {restaurant.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => void toggleFavouriteRestaurant(restaurant.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border font-label text-label-md transition-colors ${
                  isFavourite
                    ? 'bg-light-secondary-container border-light-secondary text-light-on-secondary-container'
                    : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isFavourite ? 'favorite' : 'favorite_border'}
                </span>
                <span>{isFavourite ? t.storefront.saved : t.storefront.saveKitchen}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs & Search */}
      <div className="max-w-[1280px] mx-auto w-full px-page-margin pt-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-2">
            {menuCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full font-label text-label-md border transition-colors ${
                  activeCategory === cat
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {cat === 'All' ? t.storefront.allTab : cat}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={menuSearch}
            onChange={(e) => setMenuSearch(e.target.value)}
            placeholder={t.storefront.searchMenuPlaceholder}
            className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </div>

        {/* Dishes Layout: Photo Grid or Compact Menu List */}
        {visibleProducts.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl text-center text-light-on-surface-variant">
            No dishes found matching your filter.
          </div>
        ) : restaurant.menuLayout === 'compact' ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant divide-y divide-light-outline-variant">
            {visibleProducts.map((dish) => (
              <div
                key={dish.id}
                className="p-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low/50"
              >
                <div
                  onClick={() => navigate({ view: 'dish', dishId: dish.id })}
                  className="flex items-center gap-gutter-md min-w-0 cursor-pointer flex-1"
                >
                  <SafeImage
                    src={dish.image}
                    alt={dish.name}
                    className="w-16 h-16 rounded-md object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface">{dish.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                      {dish.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-md shrink-0">
                  <span className="font-title text-title-md tabular-nums">
                    {formatTZS(dish.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!dish.available || !restaurant.isOpen}
                    onClick={() => addToCart(dish)}
                    className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-tertiary disabled:opacity-45"
                  >
                    {dish.available ? t.home.add : t.dish.unavailable}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {visibleProducts.map((dish) => (
              <article
                key={dish.id}
                className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between"
              >
                <div
                  onClick={() => navigate({ view: 'dish', dishId: dish.id })}
                  className="cursor-pointer"
                >
                  <div className="relative h-48 bg-light-surface-container">
                    <SafeImage
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover"
                    />
                    {!dish.available && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
                        {t.dish.unavailable}
                      </span>
                    )}
                  </div>
                  <div className="p-gutter-lg flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-primary">
                      {dish.categoryName}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      {dish.name}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {dish.description}
                    </p>
                  </div>
                </div>
                <div className="px-gutter-lg pb-gutter-lg flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">
                    {formatTZS(dish.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!dish.available || !restaurant.isOpen}
                    onClick={() => addToCart(dish)}
                    className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-tertiary disabled:opacity-45"
                  >
                    {!restaurant.isOpen
                      ? t.storefront.closed
                      : dish.available
                      ? t.dish.addToCart
                      : t.dish.unavailable}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Live Firestore Customer Reviews */}
        {restaurantReviews.length > 0 && (
          <section className="pt-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Verified Customer Reviews ({restaurantReviews.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {restaurantReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-md flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-sm text-light-on-surface">
                      {rev.customerName}
                    </span>
                    <span className="font-label text-label-sm text-light-primary tabular-nums">
                      {'★'.repeat(rev.rating)} ({rev.rating}/5)
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
