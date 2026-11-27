import React, { useState } from 'react';
import { IMAGES } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { ImageUploader } from '../../components/ImageUploader';
import { PartnerShell } from './PartnerShell';

const BRAND_COLORS = ['#145C42', '#006C45', '#202522', '#0B3B2A', '#8B4513'];

export const PartnerBrandingPage: React.FC = () => {
  const { activePartnerRestaurant, updateRestaurantBranding } = useStore();

  const [logo, setLogo] = useState(activePartnerRestaurant?.logo || '');
  const [logoPath, setLogoPath] = useState(activePartnerRestaurant?.logoPath || '');
  const [coverImage, setCoverImage] = useState(activePartnerRestaurant?.coverImage || IMAGES.restZanzibar);
  const [coverImagePath, setCoverImagePath] = useState(activePartnerRestaurant?.coverImagePath || '');
  const [initials, setInitials] = useState(activePartnerRestaurant?.initials || 'MC');
  const [logoColor, setLogoColor] = useState(activePartnerRestaurant?.logoColor || '#145C42');
  const [description, setDescription] = useState(activePartnerRestaurant?.description || '');
  const [phone, setPhone] = useState(activePartnerRestaurant?.phone || '');
  const [openingHours, setOpeningHours] = useState(activePartnerRestaurant?.openingHours || '');
  const [menuLayout, setMenuLayout] = useState<'grid' | 'compact'>(
    activePartnerRestaurant?.menuLayout || 'grid'
  );

  if (!activePartnerRestaurant) return <PartnerShell title="Branding" subtitle=""><div /></PartnerShell>;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateRestaurantBranding(activePartnerRestaurant.id, {
      logo,
      logoPath,
      coverImage,
      coverImagePath,
      initials: initials.trim().slice(0, 3).toUpperCase() || 'MC',
      logoColor,
      description: description.trim(),
      phone: phone.trim(),
      openingHours: openingHours.trim(),
      menuLayout,
    });
  };

  return (
    <PartnerShell
      title="Storefront Branding"
      subtitle="Upload your restaurant logo & cover image to Supabase Storage and customize layout"
    >
      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
      >
        <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <ImageUploader
            label="Restaurant Logo (Supabase restaurant-logos • Max 5 MB)"
            bucket="restaurant-logos"
            restaurantId={activePartnerRestaurant.id}
            currentUrl={logo}
            currentPath={logoPath}
            aspectClass="h-32 w-32"
            onUploaded={async (res) => {
              setLogo(res.url);
              setLogoPath(res.path);
              await updateRestaurantBranding(activePartnerRestaurant.id, {
                logo: res.url,
                logoPath: res.path,
              });
            }}
            onDeleted={async () => {
              setLogo('');
              setLogoPath('');
              await updateRestaurantBranding(activePartnerRestaurant.id, {
                logo: '',
                logoPath: '',
              });
            }}
          />

          <ImageUploader
            label="Storefront Cover Banner (Supabase restaurant-covers • Max 8 MB)"
            bucket="restaurant-covers"
            restaurantId={activePartnerRestaurant.id}
            currentUrl={coverImage}
            currentPath={coverImagePath}
            aspectClass="h-48 w-full"
            onUploaded={async (res) => {
              setCoverImage(res.url);
              setCoverImagePath(res.path);
              await updateRestaurantBranding(activePartnerRestaurant.id, {
                coverImage: res.url,
                coverImagePath: res.path,
              });
            }}
            onDeleted={async () => {
              setCoverImage(IMAGES.restZanzibar);
              setCoverImagePath('');
              await updateRestaurantBranding(activePartnerRestaurant.id, {
                coverImage: IMAGES.restZanzibar,
                coverImagePath: '',
              });
            }}
          />

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Kitchen Bio &amp; Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 font-body text-body-md"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Customer Phone</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Opening Hours</span>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-sm">Identity &amp; Menu Layout</h2>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Monogram Initials (fallback badge)</span>
            <input
              type="text"
              maxLength={3}
              value={initials}
              onChange={(e) => setInitials(e.target.value)}
              className="w-28 rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-headline text-title-md uppercase"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md">Accent Color</span>
            <div className="flex gap-2">
              {BRAND_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setLogoColor(hex)}
                  aria-label={`Select color ${hex}`}
                  className={`w-9 h-9 rounded-full border-2 ${
                    logoColor === hex ? 'border-light-secondary scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md">Storefront Menu Display</span>
            <label className="p-3 rounded-lg border border-light-outline-variant flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                checked={menuLayout === 'grid'}
                onChange={() => setMenuLayout('grid')}
                className="accent-light-primary"
              />
              <div>
                <span className="font-title text-title-sm block">Photo Grid</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Visual dish cards with large food photography
                </span>
              </div>
            </label>
            <label className="p-3 rounded-lg border border-light-outline-variant flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                checked={menuLayout === 'compact'}
                onChange={() => setMenuLayout('compact')}
                className="accent-light-primary"
              />
              <div>
                <span className="font-title text-title-sm block">Compact Menu List</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Dense vertical rows for fast menu scanning
                </span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-tertiary"
          >
            Publish Branding Changes
          </button>
        </div>
      </form>
    </PartnerShell>
  );
};
