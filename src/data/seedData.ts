import { Timestamp, doc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const IMAGES = {
  heroFeast:
    'https://lh3.googleusercontent.com/aida/ALJJyrA5RPNqRS_f5KtYIlWqSbXaNZIHI5tqbqU_DDE2ZmzgX_N0gXeNnj0zJOvCChGeWv--LdEp9AnxNfQrIMoPrxxatY2SYk9FQjL7VpbYogUqOW0h7XQ_4bQRIygnwXy5PQ1AwbDUi3zj207ENN5IqtpAZ0vTMGmx67Pth8b2V7drGlTxfpM5nSx5sSf27xTd1sb87RQE2AAuW-lLpo8QFJNzILSYjFQgzUP5oEcRYHp3IfMheA',
  restZanzibar:
    'https://lh3.googleusercontent.com/aida/ALJJyrD-Im8V39nmZJkHoZX1wvVhMzso1c4YfUx-gZbSwGkNv8W8TmCP7k9nVNhvkIMqbsxzBObjKos1HeIl8ekbHFoE32SUfPaIcZwwuWTTRAPRWpKm2y3MVdo1Vs-Lznq1vDGXXhNBdfkuX-cBXpzu3rjztf4vyrdoZBuduTsyRss091cpSoCdc0bDb3wOFdYdk2wg3sg2ew12mRkUO8suZnOJLbOaY9OY8X65_4U6-W5X2LKR-2fw7jvlx9xsJW4',
  restKariakoo:
    'https://lh3.googleusercontent.com/aida/ALJJyrBSEirFTE9aWQjZd4qd3hL72oeA_IOvuqmPYHVaSRqisTrbcS3R7YUhVkNfO0lzOahsJ8ekcfVgWxsNp9JYD3Ek0KRvdDcDDWqv8oTSaW_a7OXU3AWUHLv2y1yBA0N9rN_7J1M3mOOwjoscKKAOqazT4a5Ce3-84j-EuEWe1jUaUGexfbCq4oBANuSkOQhhbUcnqEzexKK-vPpT1LXvts-SWTzzrw4IzBOL4HrVwYTpiu0kSOdSty2HSGXQNAE',
  restMsasani:
    'https://lh3.googleusercontent.com/aida/ALJJyrBRvR9hz5Hc_Jl9wRecWCJ794H1aFnHAkCH19dZojZ6pbn3h4YYW1DqkSlL6guQf0sF1RH-WaLG2_A-SLcpXlZFhTq8NqWDWbXGJ0mbhaBXpAa1h94J0O0d9WLNMMf21rwtzS3x7T6qSwwP6aUigWu9pukW_43BuVojKm4zMVQ0TY-2PYtPsvLuB2nWicLoQ-RkL99tDgs8NRWKUF40hXLaU3G_yJTPpVQ1w7WWeulH6R42ABC89L0piqcI9A',
  restSerengeti:
    'https://lh3.googleusercontent.com/aida/ALJJyrDZZHr4yjFzVshBTYUXhDVuja_UcSufDziVpBTP9hHD-SJqTAGLiPPOsH6cx4bPtzz9579NKQzqEkOqQ8mMpZRHaLPmcY_U0ETbGlKQMocSqQTooC5VfLWb-_qxkGFWyEl2VoSIUEwjUV6YxjdNGPS0G3eFwhQxDZjloPq-rENhuKRpPQYDls0zrR6KnxRmv6yV_N1Xwxm1IlBZNMNCc7eF3jDrN-Gk9JkRxYYHUfRj_7jAtlVUcTxUaj8ZaLcI',
  dishSnapperPilau:
    'https://lh3.googleusercontent.com/aida/ALJJyrBOouusU0cFsnfr4xyhGt0UfF5XewIzCL5nilfb8bOYneEabSNv_A239LCCwAyBAOSkvsgXnXDH7UcYB7Qb262AkmrOXjhe9EglB64QsxbSZwu-g3-Ynhj5aezfWD9WzQdgjZaAO391SIwctVmI9-dz3vw2N13nK8F9c2cgBg23rAKBQKVozSHosqqXRdXOHMt9dpdPY0k-renaRTv4mDE6d9Ne0IcG7Rwupygfj-tq14_w1ZAmsu-j-Z0tLQ',
  dishNyamaChoma:
    'https://lh3.googleusercontent.com/aida/ALJJyrC2LztbaZkexqLY8ekfXikiJeIJy3qJ3gijqwJYsYsUAO1ActaiigwkM9oAGK-TzczIBtlsrbWWzPKKYWLWR0tAOLuTABrUmCxt0iklhReWeIBTCD49vMZZF0-_971V4wzj23LhyjeJY55Bc3EkEGIoK3ThuMYiQ_iWAM9FZX6ij3T1lFBHzq6mRn8uXopz2H8TRl9P4rMXZwsnK1sBwEPvbkps2e6drcMUNuSk69Ie_OKj4QUwCziaEAY',
  dishChickenBiryani:
    'https://lh3.googleusercontent.com/aida/ALJJyrDi1dUC2py1TPqdhorN8Oh_4FJ24klKVZy1AkpC52-FubRGRvgxdrbVl9gE6NWsIhNHZsziEj4aO2w6TYSsyOPFeShy6WxOgG0AtFSqxLQa_sd0_Kd2Z2MnNs7OkaTMnjWruBWHwCATFuo2MRh_HD1SZhbKpc_DkGrhtY9xZvCur2Nn0D_3sH_9jEa2gX3QMyoStj-my_wpk2YaHRjttWaxLPePjP2BxDIssXdFJbTd2Q3-2KuGn6zPNj2XtX4',
  dishSmashBurger:
    'https://lh3.googleusercontent.com/aida/ALJJyrBLygmnY3wSEbkIDeqveaM2fYBwoVppOaQtaGYGNGuvOB2z_yy6b-O5gkO-zdyGHFUGDlYL3vekzgdKPRDtViImyK_bJ24Gho84udcM3BxOqLnVmERqPwhhZK1ayc40zQSrNwY0tgDWr7AIMFbEE-Ca9w0QSXc3lWnZmGUx6Yt37diEnQ2PSwBhfCZ1S4iP7S4lYbO63mzf1rLNceBUf0IMDZIEEMVR1TcEcqSsca_XPPKbbg7ajzfjZLsF',
  dishMishkaki:
    'https://lh3.googleusercontent.com/aida/ALJJyrB5NeiUXRPM-_1ZXdRu4RNqVqBnDWdoUoI-k1wzDPswtE40fBbf7KphyvaMExFua6WBNflaArUrtm0vXPbW4oknvHe8FRMBNz3YrlyAuUG31HGQKhgdyKSzN-tDY7tAl4yBwOkOxpbMhlfNfMtY-XKrxzucsejn_KHWMvtfUudOalc2RzA5V_Dx7iQ3yYdAIpeTstSUwGKLUh1hn1905uFB8HqotdNiSVQTlFdCsIksxQaXAZgGzA',
};

export const DAR_AREAS = [
  'Dar es Salaam, Masaki',
  'Dar es Salaam, Oysterbay',
  'Dar es Salaam, Msasani',
  'Dar es Salaam, Mikocheni',
  'Dar es Salaam, Kariakoo',
  'Dar es Salaam, Upanga',
];

export const CRAVING_ICONS: Record<string, { icon: string; tone: 'primary' | 'secondary' }> = {
  Swahili: { icon: 'rice_bowl', tone: 'primary' },
  Grills: { icon: 'outdoor_grill', tone: 'secondary' },
  Seafood: { icon: 'set_meal', tone: 'primary' },
  Burgers: { icon: 'lunch_dining', tone: 'secondary' },
  Biryani: { icon: 'skillet', tone: 'primary' },
  Pizza: { icon: 'local_pizza', tone: 'secondary' },
  Healthy: { icon: 'eco', tone: 'primary' },
  Vitafunio: { icon: 'bakery_dining', tone: 'secondary' },
};

export function formatTZS(amount: number): string {
  return `TZS ${Math.round(amount).toLocaleString('en-US')}`;
}

export async function seedMarketplaceToFirestore(adminUid: string): Promise<void> {
  const batch = writeBatch(db);
  const now = Timestamp.now();

  // 1. Global Settings
  batch.set(doc(db, 'settings', 'platform'), {
    platformName: 'Msosi Chap',
    currency: 'TZS',
    defaultCommission: 10,
    contactEmail: 'support@msosichap.co.tz',
    contactPhone: '+255 714 555 000',
    platformLogo: IMAGES.restZanzibar,
    heroBannerImage: IMAGES.heroFeast,
    updatedAt: now,
  });

  // 2. Global Categories
  const categories = [
    { id: 'cat-swahili', name: 'Swahili', image: IMAGES.dishSnapperPilau, description: 'Coastal pilau, coconut curries, and Swahili platters', sortOrder: 1 },
    { id: 'cat-grills', name: 'Grills', image: IMAGES.dishNyamaChoma, description: 'Charcoal nyama choma ribs, mishkaki, and smoky platters', sortOrder: 2 },
    { id: 'cat-seafood', name: 'Seafood', image: IMAGES.restZanzibar, description: 'Fresh Indian Ocean red snapper, calamari, and grilled prawns', sortOrder: 3 },
    { id: 'cat-burgers', name: 'Burgers', image: IMAGES.dishSmashBurger, description: 'Double smash burgers, crispy masala fries, and shakes', sortOrder: 4 },
    { id: 'cat-biryani', name: 'Biryani', image: IMAGES.dishChickenBiryani, description: 'Fragrant saffron basmati biryani and spiced meats', sortOrder: 5 },
    { id: 'cat-pizza', name: 'Pizza', image: IMAGES.heroFeast, description: 'Wood-fired stone oven pizzas with local flavors', sortOrder: 6 },
    { id: 'cat-healthy', name: 'Healthy', image: IMAGES.dishMishkaki, description: 'Fresh avocado bowls, cold-pressed juices, and wraps', sortOrder: 7 },
    { id: 'cat-vitafunio', name: 'Vitafunio', image: IMAGES.restKariakoo, description: 'Warm chapati, samosas, viazi karai, and spiced chai', sortOrder: 8 },
  ];

  for (const cat of categories) {
    batch.set(doc(db, 'categories', cat.id), {
      ...cat,
      active: true,
    });
  }

  // 3. Approved Restaurants + Private Billing + Menu Categories
  const restaurants = [
    {
      id: 'rest-zanzibar',
      name: 'Zanzibar Grill House',
      slug: 'zanzibar-grill-house',
      initials: 'ZG',
      cuisine: 'Swahili & Seafood',
      area: 'Masaki',
      address: 'Haile Selassie Rd, Masaki, Dar es Salaam',
      phone: '+255 714 555 019',
      email: 'kitchen@zanzibargrill.co.tz',
      openingHours: '09:00 – 22:30 daily',
      description: 'Charcoal-grilled Indian Ocean seafood, fragrant coconut pilau, and coastal Swahili platters prepared fresh in Masaki.',
      logo: IMAGES.dishSnapperPilau,
      logoColor: '#145C42',
      coverImage: IMAGES.restZanzibar,
      deliveryFee: 3500,
      minimumOrder: 10000,
      prepTime: '25–35 min',
      prepMinutes: 25,
      priceTier: '$$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: true,
      approvalStatus: 'APPROVED',
      commissionRate: 10,
      rating: 4.9,
      ratingCount: 342,
      menuCategories: ['Grilled & Seafood', 'Rice & Pilau', 'Drinks & Sides'],
    },
    {
      id: 'rest-kariakoo',
      name: 'Kariakoo Spice Kitchen',
      slug: 'kariakoo-spice-kitchen',
      initials: 'KS',
      cuisine: 'Biryani & Swahili',
      area: 'Kariakoo',
      address: 'Uhuru Street, Kariakoo, Dar es Salaam',
      phone: '+255 755 320 441',
      email: 'orders@kariakoospice.co.tz',
      openingHours: '10:00 – 23:00 daily',
      description: 'Authentic beef pilau, saffron chicken biryani, and slow-cooked Swahili and coastal Indian stews.',
      logo: IMAGES.dishChickenBiryani,
      logoColor: '#006C45',
      coverImage: IMAGES.restKariakoo,
      deliveryFee: 3000,
      minimumOrder: 8000,
      prepTime: '20–30 min',
      prepMinutes: 20,
      priceTier: '$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: true,
      approvalStatus: 'APPROVED',
      commissionRate: 10,
      rating: 4.8,
      ratingCount: 289,
      menuCategories: ['Biryani & Pilau', 'Curries & Stews', 'Vitafunio & Drinks'],
    },
    {
      id: 'rest-msasani',
      name: 'Msasani Burger Co.',
      slug: 'msasani-burger-co',
      initials: 'MB',
      cuisine: 'Burgers & Fast Food',
      area: 'Msasani',
      address: 'Kimweri Avenue, Msasani, Dar es Salaam',
      phone: '+255 688 902 118',
      email: 'hello@msasaniburger.co.tz',
      openingHours: '11:00 – 23:30 daily',
      description: 'Double smash burgers on toasted brioche buns with crispy masala fries, grilled chicken wraps, and house shakes.',
      logo: IMAGES.dishSmashBurger,
      logoColor: '#202522',
      coverImage: IMAGES.restMsasani,
      deliveryFee: 3500,
      minimumOrder: 12000,
      prepTime: '15–25 min',
      prepMinutes: 15,
      priceTier: '$$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: true,
      approvalStatus: 'APPROVED',
      commissionRate: 10,
      rating: 4.7,
      ratingCount: 215,
      menuCategories: ['Smash Burgers', 'Masala Fries & Sides', 'Shakes & Sodas'],
    },
    {
      id: 'rest-serengeti',
      name: 'Serengeti Flame',
      slug: 'serengeti-flame',
      initials: 'SF',
      cuisine: 'Grills & Nyama Choma',
      area: 'Mikocheni',
      address: 'Old Bagamoyo Rd, Mikocheni, Dar es Salaam',
      phone: '+255 762 419 880',
      email: 'flame@serengetigrill.co.tz',
      openingHours: '11:00 – 23:00 daily',
      description: 'Smoky beef mishkaki, charcoal nyama choma ribs, roasted plantains, and warm layered chapati.',
      logo: IMAGES.dishNyamaChoma,
      logoColor: '#145C42',
      coverImage: IMAGES.restSerengeti,
      deliveryFee: 4000,
      minimumOrder: 15000,
      prepTime: '30–40 min',
      prepMinutes: 30,
      priceTier: '$$$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: true,
      approvalStatus: 'APPROVED',
      commissionRate: 10,
      rating: 4.8,
      ratingCount: 174,
      menuCategories: ['Nyama Choma', 'Mishkaki & Chapati', 'Drinks'],
    },
    {
      id: 'rest-oysterbay',
      name: 'Oysterbay Fresh Bowls',
      slug: 'oysterbay-fresh-bowls',
      initials: 'OF',
      cuisine: 'Healthy & Bowls',
      area: 'Oysterbay',
      address: 'Toure Drive, Oysterbay, Dar es Salaam',
      phone: '+255 784 210 665',
      email: 'care@oysterbaybowls.co.tz',
      openingHours: '08:00 – 21:00 daily',
      description: 'Fresh avocado poke bowls, grilled Swahili-spiced chicken salads, cold-pressed passion juices, and wholesome wraps.',
      logo: IMAGES.dishMishkaki,
      logoColor: '#1E7E4E',
      coverImage: IMAGES.dishMishkaki,
      deliveryFee: 3000,
      minimumOrder: 10000,
      prepTime: '15–20 min',
      prepMinutes: 15,
      priceTier: '$$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: false,
      approvalStatus: 'APPROVED',
      commissionRate: 10,
      rating: 4.6,
      ratingCount: 96,
      menuCategories: ['Fresh Bowls', 'Wraps', 'Juices & Smoothies'],
    },
    {
      id: 'rest-pending-arusha',
      name: 'Arusha Nyama Hub',
      slug: 'arusha-nyama-hub',
      initials: 'AN',
      cuisine: 'Grills & Nyama Choma',
      area: 'Sinza',
      address: 'Shekilango Rd, Sinza, Dar es Salaam',
      phone: '+255 753 118 400',
      email: 'emmanuel@arushanyamahub.co.tz',
      openingHours: '11:00 – 23:00 daily',
      description: 'Northern-style charcoal-roasted mbuzi choma, ndizi kaanga, and signature pilipili ya maembe.',
      logo: IMAGES.dishNyamaChoma,
      logoColor: '#145C42',
      coverImage: IMAGES.restSerengeti,
      deliveryFee: 3500,
      minimumOrder: 12000,
      prepTime: '25–35 min',
      prepMinutes: 25,
      priceTier: '$$',
      menuLayout: 'grid',
      isOpen: true,
      isFeatured: false,
      approvalStatus: 'PENDING',
      commissionRate: 10,
      rating: 4.8,
      ratingCount: 0,
      menuCategories: ['Nyama Choma', 'Sides & Drinks'],
    },
  ];

  for (const r of restaurants) {
    const { menuCategories, ...restDoc } = r;
    batch.set(doc(db, 'restaurants', r.id), {
      ...restDoc,
      ownerId: adminUid,
      createdAt: now,
      updatedAt: now,
    });
    batch.set(doc(db, 'restaurants', r.id, 'private', 'billing'), {
      ownerId: adminUid,
      businessName: `${r.name} Ltd`,
      payoutAccount: `Vodacom M-Pesa • ${r.phone}`,
      notifySound: true,
      notifySms: true,
      updatedAt: now,
    });
    menuCategories.forEach((catName, idx) => {
      const catId = `${r.id}-cat-${idx + 1}`;
      batch.set(doc(db, 'restaurants', r.id, 'menuCategories', catId), {
        id: catId,
        restaurantId: r.id,
        name: catName,
        sortOrder: idx + 1,
        active: true,
        createdAt: now,
      });
    });
  }

  // 4. Products
  const products = [
    {
      id: 'dish-snapper-pilau',
      restaurantId: 'rest-zanzibar',
      categoryId: 'rest-zanzibar-cat-1',
      categoryName: 'Grilled & Seafood',
      name: 'Grilled Red Snapper & Coconut Pilau',
      description: 'Fresh Indian Ocean red snapper fillet marinated in coastal spices and lime, charcoal-grilled with coconut pilau.',
      price: 24500,
      image: IMAGES.dishSnapperPilau,
      featured: true,
      popular: true,
      weeklyOrders: 142,
      addOns: [
        { id: 'addon-extra-pilau', name: 'Extra Coconut Pilau Rice', price: 4500 },
        { id: 'addon-garlic-prawns', name: 'Grilled Garlic Prawns Skewer', price: 6000 },
        { id: 'addon-pili-pili', name: 'House Spicy Pili-Pili Sauce', price: 1500 },
      ],
    },
    {
      id: 'dish-zanzibar-beef',
      restaurantId: 'rest-zanzibar',
      categoryId: 'rest-zanzibar-cat-1',
      categoryName: 'Grilled & Seafood',
      name: 'Zanzibar Spice Beef Platter',
      description: 'Slow-marinated prime beef ribs grilled over mangrove charcoal with roasted plantains and fresh kachumbari.',
      price: 26000,
      image: IMAGES.dishNyamaChoma,
      featured: false,
      popular: false,
      weeklyOrders: 98,
      addOns: [
        { id: 'addon-chapati', name: '2x Warm Layered Chapati', price: 3000 },
        { id: 'addon-pili', name: 'House Spicy Pili-Pili Sauce', price: 1500 },
      ],
    },
    {
      id: 'dish-coastal-mishkaki',
      restaurantId: 'rest-zanzibar',
      categoryId: 'rest-zanzibar-cat-2',
      categoryName: 'Rice & Pilau',
      name: 'Coastal Mishkaki Skewers',
      description: 'Four tender tamarind-glazed beef skewers served with warm chapati and house pili-pili.',
      price: 14500,
      image: IMAGES.dishMishkaki,
      featured: false,
      popular: false,
      weeklyOrders: 84,
      addOns: [{ id: 'addon-extra-skewer', name: 'Extra Beef Mishkaki Skewer', price: 4000 }],
    },
    {
      id: 'dish-swahili-biryani',
      restaurantId: 'rest-kariakoo',
      categoryId: 'rest-kariakoo-cat-1',
      categoryName: 'Biryani & Pilau',
      name: 'Swahili Chicken Biryani',
      description: 'Slow-cooked spiced chicken layered with saffron basmati, caramelized onions, and cooling raita.',
      price: 16500,
      image: IMAGES.dishChickenBiryani,
      featured: true,
      popular: true,
      weeklyOrders: 164,
      addOns: [
        { id: 'addon-boiled-egg', name: 'Spiced Masala Egg', price: 1500 },
        { id: 'addon-raita', name: 'Extra Mint & Cucumber Raita', price: 2000 },
      ],
    },
    {
      id: 'dish-double-masaki-smash',
      restaurantId: 'rest-msasani',
      categoryId: 'rest-msasani-cat-1',
      categoryName: 'Smash Burgers',
      name: 'Double Masaki Smash',
      description: 'Two seared beef patties, aged cheddar, caramelized onions, house burger sauce, and crispy masala fries.',
      price: 18000,
      image: IMAGES.dishSmashBurger,
      featured: true,
      popular: true,
      weeklyOrders: 138,
      addOns: [
        { id: 'addon-cheese', name: 'Extra Aged Cheddar Slice', price: 2500 },
        { id: 'addon-masala-fries', name: 'Upgrade to Large Masala Fries', price: 3500 },
      ],
    },
    {
      id: 'dish-nyama-choma-platter',
      restaurantId: 'rest-serengeti',
      categoryId: 'rest-serengeti-cat-1',
      categoryName: 'Nyama Choma',
      name: 'Nyama Choma Platter',
      description: 'Charcoal-grilled beef ribs with roasted plantains, ugali, and fresh tomato-onion kachumbari.',
      price: 22000,
      image: IMAGES.dishNyamaChoma,
      featured: true,
      popular: true,
      weeklyOrders: 121,
      addOns: [
        { id: 'addon-extra-ugali', name: 'Extra Hot Ugali Portion', price: 2500 },
        { id: 'addon-extra-ndizi', name: 'Roasted Plantains (Ndizi Choma)', price: 3500 },
      ],
    },
    {
      id: 'dish-oysterbay-avocado-bowl',
      restaurantId: 'rest-oysterbay',
      categoryId: 'rest-oysterbay-cat-1',
      categoryName: 'Fresh Bowls',
      name: 'Oysterbay Grilled Chicken & Avocado Bowl',
      description: 'Herb-marinated chicken breast, ripe coastal avocado, brown rice, mango salsa, and sesame-lime dressing.',
      price: 19500,
      image: IMAGES.dishMishkaki,
      featured: true,
      popular: false,
      weeklyOrders: 68,
      addOns: [{ id: 'addon-passion-juice', name: 'Fresh Passion Fruit Juice', price: 4000 }],
    },
  ];

  for (const p of products) {
    batch.set(doc(db, 'products', p.id), {
      ...p,
      ownerId: adminUid,
      available: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  // 5. Promotions
  batch.set(doc(db, 'promotions', 'promo-weekend-feast'), {
    id: 'promo-weekend-feast',
    title: 'Family Nyama Choma Feast for 4',
    badge: 'Weekend Promo • 20% OFF',
    description:
      'Order any family platter from Serengeti Flame or Zanzibar Grill House and enjoy fresh Dar es Salaam delivery.',
    image: IMAGES.heroFeast,
    restaurantId: 'rest-zanzibar',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    active: true,
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    createdAt: now,
    updatedAt: now,
  });

  await batch.commit();
}
