import React from 'react';
import { CRAVING_ICONS, IMAGES, formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';

export const HomePage: React.FC = () => {
  const {
    t,
    restaurants,
    products,
    categories,
    promotions,
    platformSettings,
    isAdmin,
    seedStarterMarketplace,
    navigate,
    addToCart,
    selectedArea,
  } = useStore();

  const approvedRestaurants = restaurants.filter((r) => r.approvalStatus === 'APPROVED');
  const featuredRestaurants = approvedRestaurants.slice(0, 3);
  const recentRestaurants = approvedRestaurants.slice(3, 5);
  const popularProducts = products
    .filter((p) => p.available && (p.popular || p.featured))
    .slice(0, 4);

  const activePromo = promotions.find((p) => p.active);

  return (
    <div className="flex flex-col pb-section">
      {/* Admin Seed Prompt when freshly provisioned Firestore database is empty */}
      {isAdmin && approvedRestaurants.length === 0 && (
        <div className="max-w-[1280px] mx-auto w-full px-page-margin pt-gutter-lg">
          <div className="rounded-xl bg-light-primary-container/50 border border-light-primary/30 p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-lg text-light-primary">
                {t.home.dbReady}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t.home.dbEmpty}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void seedStarterMarketplace()}
              className="px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary shrink-0"
            >
              {t.home.seedStarter}
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="max-w-[1280px] mx-auto w-full px-page-margin pt-gutter-xl pb-section">
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center shadow-sm">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                location_on
              </span>
              <span>
                {t.home.heroBadgePrefix} {selectedArea}
              </span>
            </div>

            <h1 className="font-headline text-display-md sm:text-display-lg text-light-on-surface tracking-tight">
              {t.home.heroTitle}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl">
              {t.home.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              <button
                type="button"
                onClick={() => navigate({ view: 'explore' })}
                className="inline-flex items-center gap-2 px-gutter-xl py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-tertiary transition-colors"
              >
                <span>{t.home.orderNow}</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate({ view: 'partner-register' })}
                className="inline-flex items-center gap-2 px-gutter-xl py-3.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors"
              >
                <span>{t.home.registerRestaurant}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden aspect-[4/3] bg-light-surface-container border border-light-outline-variant">
              <SafeImage
                src={platformSettings.heroBannerImage || IMAGES.heroFeast}
                alt="Dar es Salaam grilled feast platter"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Craving Categories */}
      <section className="max-w-[1280px] mx-auto w-full px-page-margin pb-section flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {t.home.browseByCraving}
          </h2>
          <button
            type="button"
            onClick={() => navigate({ view: 'explore' })}
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            {t.home.viewAllKitchens}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter-md">
          {categories.map((cat) => {
            const style = CRAVING_ICONS[cat.name] || { icon: 'restaurant', tone: 'primary' };
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ view: 'explore', category: cat.name })}
                className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-md flex flex-col items-center gap-2.5 hover:border-light-primary hover:shadow-sm transition-all text-center"
              >
                <span
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    style.tone === 'primary'
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    {style.icon}
                  </span>
                </span>
                <span className="font-title text-title-sm text-light-on-surface">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="max-w-[1280px] mx-auto w-full px-page-margin pb-section flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {t.home.featuredRestaurants}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: 'explore' })}
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            {t.home.seeAll} ({approvedRestaurants.length})
          </button>
        </div>

        {approvedRestaurants.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.home.noRestaurants}
            </p>
            <button
              type="button"
              onClick={() => navigate({ view: 'partner-register' })}
              className="px-gutter-lg py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              {t.home.applyPartner}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {featuredRestaurants.map((rest) => (
              <article
                key={rest.id}
                onClick={() => navigate({ view: 'restaurant', restaurantId: rest.id })}
                className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col hover:border-light-primary hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="relative h-48 bg-light-surface-container">
                  <SafeImage
                    src={rest.coverImage}
                    alt={rest.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full font-label text-label-sm ${
                      rest.isOpen
                        ? 'bg-light-success-container text-light-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {rest.isOpen ? t.home.open : t.home.closed}
                  </span>
                </div>

                <div className="p-gutter-lg flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-headline text-title-lg text-light-on-surface">{rest.name}</h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums shrink-0">
                      ★ {rest.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {rest.cuisine} • {rest.area}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant text-body-sm text-light-on-surface-variant tabular-nums">
                    <span>{rest.prepTime}</span>
                    <span>
                      {t.home.delivery} {formatTZS(rest.deliveryFee)}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Popular Meals */}
      {popularProducts.length > 0 && (
        <section className="max-w-[1280px] mx-auto w-full px-page-margin pb-section flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {t.home.popularMeals}
            </h2>
            <button
              type="button"
              onClick={() => navigate({ view: 'explore' })}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              {t.home.browseFullMenu}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {popularProducts.map((dish) => {
              const rest = approvedRestaurants.find((r) => r.id === dish.restaurantId);
              return (
                <article
                  key={dish.id}
                  className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden flex flex-col justify-between hover:border-light-primary transition-colors"
                >
                  <div
                    onClick={() => navigate({ view: 'dish', dishId: dish.id })}
                    className="cursor-pointer"
                  >
                    <div className="h-44 bg-light-surface-container overflow-hidden">
                      <SafeImage
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-gutter-md flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-primary">
                        {rest?.name || 'Local Kitchen'}
                      </span>
                      <h3 className="font-headline text-title-md text-light-on-surface line-clamp-1">
                        {dish.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                        {dish.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-gutter-md pb-gutter-md flex items-center justify-between gap-2 pt-2">
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      {formatTZS(dish.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(dish)}
                      className="px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-tertiary transition-colors"
                    >
                      {t.home.add}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Weekend Promo + Recently Added */}
      <section className="max-w-[1280px] mx-auto w-full px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {activePromo && (
          <div className="lg:col-span-7 bg-light-primary text-light-on-primary rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg overflow-hidden relative">
            <div className="flex flex-col gap-gutter-sm relative z-10 max-w-lg">
              <span className="px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md self-start">
                {activePromo.badge || 'Special Offer'}
              </span>
              <h2 className="font-headline text-headline-lg">{activePromo.title}</h2>
              <p className="font-body text-body-md text-light-primary-container">
                {activePromo.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(
                  activePromo.restaurantId
                    ? { view: 'restaurant', restaurantId: activePromo.restaurantId }
                    : { view: 'explore' }
                )
              }
              className="self-start px-gutter-xl py-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-95 transition-opacity"
            >
              {t.home.claimOffer}
            </button>
          </div>
        )}

        <div
          className={`${
            activePromo ? 'lg:col-span-5' : 'lg:col-span-12'
          } bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md`}
        >
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {t.home.recentKitchens}
          </h2>
          {recentRestaurants.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.home.exploreAllKitchens}
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {recentRestaurants.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => navigate({ view: 'restaurant', restaurantId: r.id })}
                  className="flex items-center justify-between gap-gutter-md p-gutter-sm rounded-lg hover:bg-light-surface-container-low text-left transition-colors"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <SafeImage
                      src={r.logo || r.coverImage}
                      alt={r.name}
                      className="w-14 h-14 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-title text-title-md text-light-on-surface block truncate">
                        {r.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant block truncate">
                        {r.cuisine} • {r.area}
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0">
                    chevron_right
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
