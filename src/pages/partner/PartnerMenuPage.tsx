import React, { useState } from 'react';
import { IMAGES, formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { ImageUploader } from '../../components/ImageUploader';
import { DishAddon, Product } from '../../types';
import { PartnerShell } from './PartnerShell';

export const PartnerMenuPage: React.FC = () => {
  const {
    activePartnerRestaurant,
    activePartnerMenuCategories,
    products,
    addMenuCategory,
    deleteMenuCategory,
    saveProduct,
    deleteProduct,
    toggleProductAvailability,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);

  const [dishName, setDishName] = useState('');
  const [dishPrice, setDishPrice] = useState('18000');
  const [dishCategoryId, setDishCategoryId] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishImage, setDishImage] = useState(IMAGES.dishSnapperPilau);
  const [dishImagePath, setDishImagePath] = useState('');
  const [dishFeatured, setDishFeatured] = useState(false);
  const [dishAddons, setDishAddons] = useState<DishAddon[]>([]);
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState('2500');

  if (!activePartnerRestaurant) return <PartnerShell title="Menu" subtitle=""><div /></PartnerShell>;

  const restProducts = products.filter((p) => p.restaurantId === activePartnerRestaurant.id);
  const filteredProducts =
    selectedCategory === 'All'
      ? restProducts
      : restProducts.filter((p) => p.categoryName === selectedCategory);

  const openCreateModal = () => {
    setEditingProduct(null);
    setDishName('');
    setDishPrice('18000');
    setDishCategoryId(activePartnerMenuCategories[0]?.id || 'default-cat');
    setDishDesc('');
    setDishImage(IMAGES.dishSnapperPilau);
    setDishImagePath('');
    setDishFeatured(false);
    setDishAddons([]);
    setShowProductModal(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setDishName(p.name);
    setDishPrice(String(p.price));
    setDishCategoryId(p.categoryId);
    setDishDesc(p.description);
    setDishImage(p.image);
    setDishImagePath(p.imagePath || '');
    setDishFeatured(p.featured);
    setDishAddons(p.addOns || []);
    setShowProductModal(true);
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCat = activePartnerMenuCategories.find((c) => c.id === dishCategoryId);
    const catName = matchedCat?.name || activePartnerMenuCategories[0]?.name || 'Signature Dishes';
    await saveProduct(
      {
        restaurantId: activePartnerRestaurant.id,
        categoryId: dishCategoryId || `${activePartnerRestaurant.id}-cat-1`,
        categoryName: catName,
        name: dishName.trim(),
        description: dishDesc.trim(),
        price: Math.max(500, parseInt(dishPrice, 10) || 10000),
        image: dishImage,
        imagePath: dishImagePath || undefined,
        available: editingProduct ? editingProduct.available : true,
        featured: dishFeatured,
        addOns: dishAddons,
      },
      editingProduct?.id
    );
    setShowProductModal(false);
  };

  const handleAddAddon = () => {
    if (!addonName.trim()) return;
    setDishAddons((prev) => [
      ...prev,
      {
        id: `addon-${Date.now()}`,
        name: addonName.trim(),
        price: Math.max(0, parseInt(addonPrice, 10) || 0),
      },
    ]);
    setAddonName('');
  };

  return (
    <PartnerShell
      title="Menu Management"
      subtitle={`Manage categories, food photos (Supabase Storage), prices, and add-ons`}
      headerRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCategoryModal(true)}
            className="px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md"
          >
            + Category
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-tertiary"
          >
            + Add Dish
          </button>
        </div>
      }
    >
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`px-4 py-2 rounded-full border font-label text-label-md ${
            selectedCategory === 'All'
              ? 'bg-light-primary text-light-on-primary border-light-primary'
              : 'bg-light-surface-container-lowest border-light-outline-variant'
          }`}
        >
          All ({restProducts.length})
        </button>
        {activePartnerMenuCategories.map((cat) => (
          <div key={cat.id} className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-4 py-2 rounded-full border font-label text-label-md ${
                selectedCategory === cat.name
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest border-light-outline-variant'
              }`}
            >
              {cat.name}
            </button>
            <button
              type="button"
              title="Delete category"
              onClick={() => void deleteMenuCategory(activePartnerRestaurant.id, cat.id)}
              className="text-light-error text-label-sm px-1 hover:underline"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Menu Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            No dishes in this category yet. Click &ldquo;+ Add Dish&rdquo; to create your first menu item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {filteredProducts.map((dish) => (
            <article
              key={dish.id}
              className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-light-surface-container relative">
                  <SafeImage src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      dish.available
                        ? 'bg-light-success-container text-light-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {dish.available ? 'Available' : 'Out of Stock'}
                  </span>
                </div>
                <div className="p-gutter-lg flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-primary">
                    {dish.categoryName}
                  </span>
                  <h3 className="font-headline text-title-md">{dish.name}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                    {dish.description}
                  </p>
                  <span className="font-title text-title-md text-light-primary tabular-nums pt-1">
                    {formatTZS(dish.price)}
                  </span>
                </div>
              </div>

              <div className="px-gutter-lg pb-gutter-lg pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void toggleProductAvailability(dish)}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  {dish.available ? 'Mark Unavailable' : 'Mark Available'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(dish)}
                    className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteProduct(dish)}
                    className="px-3 py-1.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* New Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-dark-charcoal/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl max-w-sm w-full flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm">Add Menu Category</h2>
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g. Grilled Platters"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (newCategoryName.trim()) {
                    void addMenuCategory(activePartnerRestaurant.id, newCategoryName);
                    setNewCategoryName('');
                    setShowCategoryModal(false);
                  }
                }}
                className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-dark-charcoal/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDish}
            className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl max-w-xl w-full max-h-[90vh] overflow-y-auto flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add Food Item'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="p-1 text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <ImageUploader
              label="Food Photo (Supabase food-images • Max 5 MB)"
              bucket="food-images"
              restaurantId={activePartnerRestaurant.id}
              currentUrl={dishImage}
              currentPath={dishImagePath}
              onUploaded={(res) => {
                setDishImage(res.url);
                setDishImagePath(res.path);
              }}
              onDeleted={() => {
                setDishImage(IMAGES.dishSnapperPilau);
                setDishImagePath('');
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Dish Name</span>
                <input
                  type="text"
                  required
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">Price (TZS)</span>
                <input
                  type="number"
                  required
                  min={500}
                  value={dishPrice}
                  onChange={(e) => setDishPrice(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 tabular-nums"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Menu Category</span>
              <select
                value={dishCategoryId}
                onChange={(e) => setDishCategoryId(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5"
              >
                {activePartnerMenuCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Description</span>
              <textarea
                rows={2}
                required
                value={dishDesc}
                onChange={(e) => setDishDesc(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3"
              />
            </label>

            <label className="flex items-center gap-2 font-label text-label-md cursor-pointer">
              <input
                type="checkbox"
                checked={dishFeatured}
                onChange={(e) => setDishFeatured(e.target.checked)}
                className="w-4 h-4 accent-light-primary"
              />
              <span>Feature this dish on storefront</span>
            </label>

            {/* Add-ons Builder */}
            <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2">
              <span className="font-label text-label-md">Optional Extras / Add-ons</span>
              {dishAddons.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-body-sm bg-light-surface-container-low px-3 py-1.5 rounded-md">
                  <span>{a.name} (+{formatTZS(a.price)})</span>
                  <button
                    type="button"
                    onClick={() => setDishAddons((prev) => prev.filter((x) => x.id !== a.id))}
                    className="text-light-error"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Extra name"
                  value={addonName}
                  onChange={(e) => setAddonName(e.target.value)}
                  className="flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-body-sm"
                />
                <input
                  type="number"
                  placeholder="TZS"
                  value={addonPrice}
                  onChange={(e) => setAddonPrice(e.target.value)}
                  className="w-24 rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 text-body-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleAddAddon}
                  className="px-3 py-1.5 rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Save Dish
              </button>
            </div>
          </form>
        </div>
      )}
    </PartnerShell>
  );
};
