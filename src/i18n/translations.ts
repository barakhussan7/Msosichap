import type { AppLanguage } from '../types';

export interface TranslationBundle {
  nav: {
    explore: string;
    trackOrder: string;
    forRestaurants: string;
    restaurantPortal: string;
    admin: string;
    logIn: string;
    signUp: string;
    searchPlaceholder: string;
    languageLabel: string;
    english: string;
    kiswahili: string;
  };
  footer: {
    exploreKitchens: string;
    partnerWithUs: string;
    restaurantPortal: string;
    adminConsole: string;
    myAccount: string;
    tagline: string;
  };
  auth: {
    signInTitle: string;
    signUpTitle: string;
    resetTitle: string;
    adminBadge: string;
    adminSignInTitle: string;
    adminSignUpTitle: string;
    adminResetTitle: string;
    adminNotice: string;
    customer: string;
    restaurantOwner: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    passwordPlaceholder: string;
    pleaseWait: string;
    signIn: string;
    createAccount: string;
    createAdminAccount: string;
    sendResetLink: string;
    or: string;
    continueGoogle: string;
    forgotPassword: string;
    signUpAsAdmin: string;
    alreadyHaveAccount: string;
  };
  home: {
    heroBadgePrefix: string;
    heroTitle: string;
    heroSubtitle: string;
    orderNow: string;
    registerRestaurant: string;
    browseByCraving: string;
    viewAllKitchens: string;
    featuredRestaurants: string;
    featuredSubtitle: string;
    seeAll: string;
    open: string;
    closed: string;
    delivery: string;
    popularMeals: string;
    browseFullMenu: string;
    add: string;
    claimOffer: string;
    recentKitchens: string;
    exploreAllKitchens: string;
    noRestaurants: string;
    applyPartner: string;
    dbReady: string;
    dbEmpty: string;
    seedStarter: string;
  };
  explore: {
    title: string;
    availableSuffix: string;
    searchPlaceholder: string;
    sortPopular: string;
    sortRating: string;
    sortDelivery: string;
    filters: string;
    reset: string;
    openNowOnly: string;
    cravingCategory: string;
    all: string;
    priceTier: string;
    any: string;
    noMatches: string;
    tryClearing: string;
  };
  storefront: {
    notFound: string;
    backDiscovery: string;
    allRestaurants: string;
    openNow: string;
    closed: string;
    reviews: string;
    saved: string;
    saveKitchen: string;
    allTab: string;
    searchMenuPlaceholder: string;
  };
  dish: {
    notFound: string;
    browseRestaurants: string;
    home: string;
    optionalAddons: string;
    specialInstructions: string;
    instructionsPlaceholder: string;
    addToCart: string;
    unavailable: string;
  };
  cart: {
    emptyTitle: string;
    emptyDesc: string;
    exploreRestaurants: string;
    title: string;
    orderingFrom: string;
    clearCart: string;
    singleRestRule: string;
    each: string;
    orderSummary: string;
    subtotal: string;
    deliveryFee: string;
    total: string;
    signInToCheckout: string;
    proceedToCheckout: string;
  };
  checkout: {
    signInTitle: string;
    signInDesc: string;
    signInBtn: string;
    emptyTitle: string;
    browseRestaurants: string;
    title: string;
    deliveryPaymentFor: string;
    deliveryInfo: string;
    recipientName: string;
    phone: string;
    streetAddress: string;
    landmark: string;
    kitchenNotes: string;
    paymentMethod: string;
    available: string;
    comingSoon: string;
    comingSoonShort: string;
    orderSummary: string;
    estSubtotal: string;
    totalPayable: string;
    verifiedNote: string;
    submitting: string;
    placeOrder: string;
  };
  tracking: {
    notFound: string;
    viewHistory: string;
    liveTracking: string;
    estReady: string;
    callRestaurant: string;
    cancelOrder: string;
    steps: {
      PENDING: string;
      ACCEPTED: string;
      PREPARING: string;
      READY: string;
      COMPLETED: string;
    };
  };
  account: {
    signInTitle: string;
    signInDesc: string;
    signIn: string;
    createAccount: string;
    openPartner: string;
    openAdmin: string;
    logOut: string;
    personalDetails: string;
    languagePreference: string;
    languageHint: string;
    fullName: string;
    phone: string;
    saveChanges: string;
    savedAddresses: string;
    noAddresses: string;
    defaultBadge: string;
    setDefault: string;
    addAddress: string;
    orderHistory: string;
    noOrders: string;
    track: string;
    reorder: string;
    favKitchens: string;
    noFavs: string;
    remove: string;
  };
  partner: {
    dashboard: string;
    orders: string;
    menu: string;
    branding: string;
    settings: string;
    viewStorefront: string;
    registerAnother: string;
    marketplace: string;
    adminConsole: string;
    restaurantPortal: string;
    signInTitle: string;
    signInDesc: string;
    signInBtn: string;
    applyPartner: string;
    backMarketplace: string;
  };
  admin: {
    portalTitle: string;
    portalSubtitle: string;
    overview: string;
    restaurants: string;
    users: string;
    orders: string;
    categories: string;
    promotions: string;
    settings: string;
    signIn: string;
    signUpAsAdmin: string;
    marketplaceHome: string;
    backMarketplace: string;
    restaurantPortal: string;
    switchAccount: string;
    adminConsole: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  en: {
    nav: {
      explore: 'Explore',
      trackOrder: 'Track Order',
      forRestaurants: 'For Restaurants',
      restaurantPortal: 'Restaurant Portal',
      admin: 'Admin',
      logIn: 'Log in',
      signUp: 'Sign Up',
      searchPlaceholder: 'What are you craving today?',
      languageLabel: 'Language',
      english: 'English',
      kiswahili: 'Kiswahili',
    },
    footer: {
      exploreKitchens: 'Explore Kitchens',
      partnerWithUs: 'Partner With Us',
      restaurantPortal: 'Restaurant Portal',
      adminConsole: 'Admin Console',
      myAccount: 'My Account',
      tagline: '© 2026 Msosi Chap Tanzania',
    },
    auth: {
      signInTitle: 'Sign in to Msosi Chap',
      signUpTitle: 'Create your account',
      resetTitle: 'Reset your password',
      adminBadge: 'Restricted Admin Access',
      adminSignInTitle: 'Administrator Sign In',
      adminSignUpTitle: 'Sign Up as Admin',
      adminResetTitle: 'Reset Admin Password',
      adminNotice:
        'Admin privileges are granted exclusively after verifying an authorized administrator email address or signing in via Google with that authorized email.',
      customer: 'Customer',
      restaurantOwner: 'Restaurant Owner',
      fullName: 'Full name',
      email: 'Email address',
      phone: 'Phone number',
      password: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      pleaseWait: 'Please wait...',
      signIn: 'Sign In',
      createAccount: 'Create Account',
      createAdminAccount: 'Create Admin Account',
      sendResetLink: 'Send Reset Link',
      or: 'or',
      continueGoogle: 'Continue with Google',
      forgotPassword: 'Forgot password?',
      signUpAsAdmin: 'Sign up as Admin',
      alreadyHaveAccount: 'Already have an account? Sign in',
    },
    home: {
      heroBadgePrefix: 'Delivering fresh across',
      heroTitle: 'Your favourite food, just a few clicks away',
      heroSubtitle:
        "Order smoky nyama choma, coastal pilau, biryani, and grilled seafood directly from Dar es Salaam's best independent kitchens.",
      orderNow: 'Order Food Now',
      registerRestaurant: 'Register Your Restaurant',
      browseByCraving: 'Browse by craving',
      viewAllKitchens: 'View all kitchens',
      featuredRestaurants: 'Featured Restaurants',
      featuredSubtitle: 'Top-rated local kitchens delivering right now',
      seeAll: 'See all',
      open: 'Open',
      closed: 'Closed',
      delivery: 'Delivery',
      popularMeals: 'Popular Meals',
      browseFullMenu: 'Browse full menu',
      add: '+ Add',
      claimOffer: 'Claim Offer Now',
      recentKitchens: 'Recently Added Kitchens',
      exploreAllKitchens: 'Explore all approved kitchens across Dar es Salaam.',
      noRestaurants:
        'No approved restaurants are live yet. Partner applications appear here once approved by the marketplace admin.',
      applyPartner: 'Apply as Restaurant Partner',
      dbReady: 'Firestore Database Connected & Ready',
      dbEmpty:
        'Your database has no restaurants yet. Seed Dar es Salaam starter kitchens, menus, and categories directly into Cloud Firestore.',
      seedStarter: 'Seed Starter Marketplace',
    },
    explore: {
      title: 'Explore Dar es Salaam Kitchens',
      availableSuffix: 'restaurants available matching your filters',
      searchPlaceholder: 'Search dish, kitchen, or area...',
      sortPopular: 'Sort: Popularity',
      sortRating: 'Sort: Highest Rated',
      sortDelivery: 'Sort: Lowest Delivery Fee',
      filters: 'Filters',
      reset: 'Reset',
      openNowOnly: 'Open Now Only',
      cravingCategory: 'Craving Category',
      all: 'All',
      priceTier: 'Price Tier',
      any: 'Any',
      noMatches: 'No matching kitchens',
      tryClearing: 'Try clearing filters or searching another Dar es Salaam neighborhood.',
    },
    storefront: {
      notFound: 'Restaurant not found',
      backDiscovery: 'Back to Discovery',
      allRestaurants: 'All Restaurants',
      openNow: 'Open Now',
      closed: 'Closed',
      reviews: 'reviews',
      saved: 'Saved',
      saveKitchen: 'Save Kitchen',
      allTab: 'All',
      searchMenuPlaceholder: 'Search dishes in this menu...',
    },
    dish: {
      notFound: 'Dish not found',
      browseRestaurants: 'Browse Restaurants',
      home: 'Home',
      optionalAddons: 'Optional Extras & Add-ons',
      specialInstructions: 'Special Instructions (optional)',
      instructionsPlaceholder: 'e.g. No onions, pack chili sauce separately...',
      addToCart: 'Add to Cart',
      unavailable: 'Currently Unavailable',
    },
    cart: {
      emptyTitle: 'Your cart is empty',
      emptyDesc:
        "Explore Dar es Salaam's best restaurants and add freshly prepared dishes to start your order.",
      exploreRestaurants: 'Explore Restaurants',
      title: 'Your Shopping Cart',
      orderingFrom: 'Ordering from',
      clearCart: 'Clear Cart',
      singleRestRule:
        'Single-restaurant checkout rule: your cart contains items exclusively from this kitchen so meals arrive together fresh and hot.',
      each: 'each',
      orderSummary: 'Order Summary',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery Fee',
      total: 'Total',
      signInToCheckout: 'Sign in to Checkout',
      proceedToCheckout: 'Proceed to Checkout',
    },
    checkout: {
      signInTitle: 'Sign in to complete your order',
      signInDesc: 'Your order and delivery address are secured under your Msosi Chap account.',
      signInBtn: 'Sign In / Create Account',
      emptyTitle: 'No items to check out',
      browseRestaurants: 'Browse Restaurants',
      title: 'Checkout',
      deliveryPaymentFor: 'Delivery & verified payment for',
      deliveryInfo: 'Delivery Information',
      recipientName: 'Recipient Name',
      phone: 'Phone Number',
      streetAddress: 'Street / Plot / Neighborhood',
      landmark: 'Gate / Landmark Instructions',
      kitchenNotes: 'Kitchen Order Notes',
      paymentMethod: 'Payment Method',
      available: 'Available',
      comingSoon: 'Coming Soon',
      comingSoonShort: 'Coming soon — online payment API not connected yet',
      orderSummary: 'Order Summary',
      estSubtotal: 'Estimated Subtotal',
      totalPayable: 'Total Payable',
      verifiedNote:
        'Prices, availability, and delivery totals are verified server-side against Cloud Firestore at submission.',
      submitting: 'Validating & Placing Order...',
      placeOrder: 'Place Verified Order',
    },
    tracking: {
      notFound: 'Order not found',
      viewHistory: 'View Order History',
      liveTracking: 'Live Order Tracking',
      estReady: 'Est. ready by',
      callRestaurant: 'Call Restaurant',
      cancelOrder: 'Cancel Order',
      steps: {
        PENDING: 'Order placed',
        ACCEPTED: 'Restaurant accepted',
        PREPARING: 'Preparing food',
        READY: 'Ready for delivery',
        COMPLETED: 'Completed',
      },
    },
    account: {
      signInTitle: 'Sign in to view your account',
      signInDesc:
        'Manage your delivery addresses, profile photo, order history, and favourite restaurants.',
      signIn: 'Sign In',
      createAccount: 'Create Account',
      openPartner: 'Open Restaurant Portal',
      openAdmin: 'Open Admin Console',
      logOut: 'Log out',
      personalDetails: 'Personal Details & Avatar',
      languagePreference: 'App Language',
      languageHint: 'Choose your preferred language for Msosi Chap.',
      fullName: 'Full Name',
      phone: 'Phone Number',
      saveChanges: 'Save Changes',
      savedAddresses: 'Saved Addresses',
      noAddresses: 'No saved addresses yet. Add your Masaki, Mikocheni, or Upanga location below.',
      defaultBadge: 'Default',
      setDefault: 'Set default',
      addAddress: '+ Add Address',
      orderHistory: 'Order History',
      noOrders: "You haven't placed any orders yet.",
      track: 'Track',
      reorder: 'Reorder',
      favKitchens: 'Favourite Kitchens',
      noFavs: 'Save any kitchen from its storefront to find it quickly here.',
      remove: 'Remove',
    },
    partner: {
      dashboard: 'Dashboard',
      orders: 'Orders',
      menu: 'Menu',
      branding: 'Branding',
      settings: 'Settings',
      viewStorefront: 'View Live Storefront',
      registerAnother: 'Register Another Kitchen',
      marketplace: 'Customer Marketplace',
      adminConsole: 'Admin Console',
      restaurantPortal: 'Restaurant Portal',
      signInTitle: 'Restaurant Partner Sign In',
      signInDesc:
        'Sign in with your Restaurant Owner account to manage your kitchen, menu, images, and live orders.',
      signInBtn: 'Sign In',
      applyPartner: 'Apply as Partner',
      backMarketplace: 'Back to Marketplace',
    },
    admin: {
      portalTitle: 'Administrator Portal',
      portalSubtitle:
        'Sign in or register an authorized Msosi Chap administrator account to review partner applications, configure commissions, and manage promotions.',
      overview: 'Overview',
      restaurants: 'Restaurants',
      users: 'Users',
      orders: 'Orders & Ledger',
      categories: 'Categories',
      promotions: 'Promotions',
      settings: 'Platform Settings',
      signIn: 'Sign In',
      signUpAsAdmin: 'Sign Up as Admin',
      marketplaceHome: 'Marketplace Home',
      backMarketplace: 'Back to Marketplace',
      restaurantPortal: 'Restaurant Portal',
      switchAccount: 'Switch Account',
      adminConsole: 'Admin Console',
    },
  },
  sw: {
    nav: {
      explore: 'Gundua',
      trackOrder: 'Fuatilia Oda',
      forRestaurants: 'Kwa Migahawa',
      restaurantPortal: 'Tovuti ya Mgahawa',
      admin: 'Msimamizi',
      logIn: 'Ingia',
      signUp: 'Jisajili',
      searchPlaceholder: 'Unatamani kula nini leo?',
      languageLabel: 'Lugha',
      english: 'English',
      kiswahili: 'Kiswahili',
    },
    footer: {
      exploreKitchens: 'Gundua Majiko',
      partnerWithUs: 'Shirikiana Nasi',
      restaurantPortal: 'Tovuti ya Mgahawa',
      adminConsole: 'Jopo la Msimamizi',
      myAccount: 'Akaunti Yangu',
      tagline: '© 2026 Msosi Chap Tanzania',
    },
    auth: {
      signInTitle: 'Ingia Msosi Chap',
      signUpTitle: 'Fungua akaunti yako',
      resetTitle: 'Badilisha nenosiri lako',
      adminBadge: 'Ufikiaji wa Msimamizi',
      adminSignInTitle: 'Ingia kama Msimamizi',
      adminSignUpTitle: 'Jisajili kama Msimamizi',
      adminResetTitle: 'Badilisha Nenosiri la Msimamizi',
      adminNotice:
        'Mamlaka ya msimamizi hutolewa tu baada ya kuthibitisha barua pepe iliyoidhinishwa au kuingia kwa Google ukitumia barua pepe hiyo.',
      customer: 'Mteja',
      restaurantOwner: 'Mmiliki wa Mgahawa',
      fullName: 'Jina kamili',
      email: 'Barua pepe',
      phone: 'Namba ya simu',
      password: 'Nenosiri',
      passwordPlaceholder: 'Angalau herufi 6',
      pleaseWait: 'Tafadhali subiri...',
      signIn: 'Ingia',
      createAccount: 'Fungua Akaunti',
      createAdminAccount: 'Fungua Akaunti ya Msimamizi',
      sendResetLink: 'Tuma Kiungo cha Kubadilisha',
      or: 'au',
      continueGoogle: 'Endelea na Google',
      forgotPassword: 'Umesahau nenosiri?',
      signUpAsAdmin: 'Jisajili kama Msimamizi',
      alreadyHaveAccount: 'Tayari una akaunti? Ingia',
    },
    home: {
      heroBadgePrefix: 'Tunakuletea chakula kipya hadi',
      heroTitle: 'Chakula unachopenda, mibofyo michache tu',
      heroSubtitle:
        'Agiza nyama choma moto, pilau la pwani, biriani, na samaki wa kuchoma moja kwa moja kutoka majiko bora ya Dar es Salaam.',
      orderNow: 'Agiza Chakula Sasa',
      registerRestaurant: 'Sajili Mgahawa Wako',
      browseByCraving: 'Chagua kwa hamu yako',
      viewAllKitchens: 'Tazama majiko yote',
      featuredRestaurants: 'Migahawa Bora',
      featuredSubtitle: 'Majiko yanayoongoza yakihudumia sasa hivi',
      seeAll: 'Tazama yote',
      open: 'Wazi',
      closed: 'Imefungwa',
      delivery: 'Uwasilishaji',
      popularMeals: 'Vyakula Maarufu',
      browseFullMenu: 'Tazama menyu kamili',
      add: '+ Ongeza',
      claimOffer: 'Pata Ofa Sasa',
      recentKitchens: 'Majiko Mapya Yaliyoongezwa',
      exploreAllKitchens: 'Gundua majiko yote yaliyoidhinishwa jijini Dar es Salaam.',
      noRestaurants:
        'Hakuna migahawa iliyoidhinishwa bado. Maombi ya washirika yataonekana hapa yakishaidhinishwa na msimamizi.',
      applyPartner: 'Omba Kuwa Mshirika wa Mgahawa',
      dbReady: 'Hifadhidata ya Firestore Imeunganishwa na Iko Tayari',
      dbEmpty:
        'Hifadhidata bado haina migahawa. Weka majiko ya awali ya Dar es Salaam, menyu, na kategoria moja kwa moja kwenye Cloud Firestore.',
      seedStarter: 'Weka Data ya Awali',
    },
    explore: {
      title: 'Gundua Majiko ya Dar es Salaam',
      availableSuffix: 'migahawa inayopatikana kwa vichujio vyako',
      searchPlaceholder: 'Tafuta chakula, mgahawa, au eneo...',
      sortPopular: 'Panga: Maarufu Zaidi',
      sortRating: 'Panga: Ubora wa Juu',
      sortDelivery: 'Panga: Ada Ndogo ya Uwasilishaji',
      filters: 'Vichujio',
      reset: 'Weka Upya',
      openNowOnly: 'Wazi Sasa Tu',
      cravingCategory: 'Kategoria ya Chakula',
      all: 'Zote',
      priceTier: 'Kiwango cha Bei',
      any: 'Yoyote',
      noMatches: 'Hakuna majiko yaliyopatikana',
      tryClearing: 'Jaribu kuondoa vichujio au tafuta mtaa mwingine wa Dar es Salaam.',
    },
    storefront: {
      notFound: 'Mgahawa haujapatikana',
      backDiscovery: 'Rudi Kwenye Ugunduzi',
      allRestaurants: 'Migahawa Yote',
      openNow: 'Wazi Sasa',
      closed: 'Imefungwa',
      reviews: 'maoni',
      saved: 'Imehifadhiwa',
      saveKitchen: 'Hifadhi Jiko',
      allTab: 'Zote',
      searchMenuPlaceholder: 'Tafuta vyakula kwenye menyu hii...',
    },
    dish: {
      notFound: 'Chakula hakijapatikana',
      browseRestaurants: 'Tazama Migahawa',
      home: 'Nyumbani',
      optionalAddons: 'Viongezeo vya Hiari',
      specialInstructions: 'Maelekezo Maalum (hiari)',
      instructionsPlaceholder: 'mf. Usiweke vitunguu, fungasha pilipili pembeni...',
      addToCart: 'Ongeza Kwenye Kikapu',
      unavailable: 'Hakipatikani kwa Sasa',
    },
    cart: {
      emptyTitle: 'Kikapu chako kiko tupu',
      emptyDesc:
        'Gundua migahawa bora ya Dar es Salaam na ongeza vyakula vitamu kuanza oda yako.',
      exploreRestaurants: 'Gundua Migahawa',
      title: 'Kikapu Chako cha Ununuzi',
      orderingFrom: 'Unaagiza kutoka',
      clearCart: 'Futa Kikapu',
      singleRestRule:
        'Kanuni ya oda ya mgahawa mmoja: kikapu chako kina vyakula kutoka jiko hili pekee ili vifike vikiwa vibichi na moto pamoja.',
      each: 'kila kimoja',
      orderSummary: 'Muhtasari wa Oda',
      subtotal: 'Jumla Ndogo',
      deliveryFee: 'Ada ya Uwasilishaji',
      total: 'Jumla',
      signInToCheckout: 'Ingia Ili Kukamilisha',
      proceedToCheckout: 'Endelea Kulipa',
    },
    checkout: {
      signInTitle: 'Ingia ili kukamilisha oda yako',
      signInDesc: 'Oda na anwani yako ya uwasilishaji zinalindwa chini ya akaunti yako ya Msosi Chap.',
      signInBtn: 'Ingia / Fungua Akaunti',
      emptyTitle: 'Hakuna bidhaa za kulipia',
      browseRestaurants: 'Tazama Migahawa',
      title: 'Malipo na Uwasilishaji',
      deliveryPaymentFor: 'Uwasilishaji na malipo kwa',
      deliveryInfo: 'Taarifa za Uwasilishaji',
      recipientName: 'Jina la Mpokeaji',
      phone: 'Namba ya Simu',
      streetAddress: 'Mtaa / Kiwanja / Eneo',
      landmark: 'Maelekezo ya Geti / Alama',
      kitchenNotes: 'Maelezo kwa Jiko',
      paymentMethod: 'Njia ya Malipo',
      available: 'Inapatikana',
      comingSoon: 'Inakuja Hivi Karibuni',
      comingSoonShort: 'Inakuja hivi karibuni — API ya malipo ya mtandaoni haijaunganishwa bado',
      orderSummary: 'Muhtasari wa Oda',
      estSubtotal: 'Jumla Ndogo',
      totalPayable: 'Jumla ya Kulipa',
      verifiedNote:
        'Bei, upatikanaji, na jumla ya uwasilishaji vinathibitishwa na seva kupitia Cloud Firestore.',
      submitting: 'Inathibitisha na Kutuma Oda...',
      placeOrder: 'Tuma Oda Iliyothibitishwa',
    },
    tracking: {
      notFound: 'Oda haijapatikana',
      viewHistory: 'Tazama Historia ya Oda',
      liveTracking: 'Ufuatiliaji wa Oda Moja kwa Moja',
      estReady: 'Muda wa kuwa tayari:',
      callRestaurant: 'Piga Simu Mgahawa',
      cancelOrder: 'Ghairi Oda',
      steps: {
        PENDING: 'Oda imetumwa',
        ACCEPTED: 'Mgahawa umekubali',
        PREPARING: 'Chakula kinaandaliwa',
        READY: 'Tayari kuletwa',
        COMPLETED: 'Imekamilika',
      },
    },
    account: {
      signInTitle: 'Ingia kuona akaunti yako',
      signInDesc:
        'Simamia anwani zako za uwasilishaji, picha ya wasifu, historia ya oda, na migahawa uipendayo.',
      signIn: 'Ingia',
      createAccount: 'Fungua Akaunti',
      openPartner: 'Fungua Tovuti ya Mgahawa',
      openAdmin: 'Fungua Jopo la Msimamizi',
      logOut: 'Toka',
      personalDetails: 'Taarifa Binafsi na Picha',
      languagePreference: 'Lugha ya Programu',
      languageHint: 'Chagua lugha unayopendelea kutumia Msosi Chap.',
      fullName: 'Jina Kamili',
      phone: 'Namba ya Simu',
      saveChanges: 'Hifadhi Mabadiliko',
      savedAddresses: 'Anwani Zilizohifadhiwa',
      noAddresses: 'Hakuna anwani bado. Ongeza eneo lako la Masaki, Mikocheni, au Upanga hapa chini.',
      defaultBadge: 'Msingi',
      setDefault: 'Weka kama msingi',
      addAddress: '+ Ongeza Anwani',
      orderHistory: 'Historia ya Oda',
      noOrders: 'Bado hujaagiza chakula chochote.',
      track: 'Fuatilia',
      reorder: 'Agiza Tena',
      favKitchens: 'Majiko Pendwa',
      noFavs: 'Hifadhi mgahawa wowote ili uupate haraka hapa.',
      remove: 'Ondoa',
    },
    partner: {
      dashboard: 'Dashibodi',
      orders: 'Oda',
      menu: 'Menyu',
      branding: 'Mwonekano',
      settings: 'Mipangilio',
      viewStorefront: 'Tazama Duka Mtandaoni',
      registerAnother: 'Sajili Jiko Jingine',
      marketplace: 'Soko la Wateja',
      adminConsole: 'Jopo la Msimamizi',
      restaurantPortal: 'Tovuti ya Mgahawa',
      signInTitle: 'Ingia kama Mshirika wa Mgahawa',
      signInDesc:
        'Ingia kwa akaunti yako ya Mmiliki wa Mgahawa ili kusimamia jiko, menyu, picha, na oda za moja kwa moja.',
      signInBtn: 'Ingia',
      applyPartner: 'Omba Kuwa Mshirika',
      backMarketplace: 'Rudi Sokoni',
    },
    admin: {
      portalTitle: 'Jopo la Msimamizi',
      portalSubtitle:
        'Ingia au sajili akaunti ya msimamizi iliyoidhinishwa ili kukagua maombi ya migahawa, kuweka kamisheni, na kusimamia matangazo.',
      overview: 'Muhtasari',
      restaurants: 'Migahawa',
      users: 'Watumiaji',
      orders: 'Oda na Malipo',
      categories: 'Kategoria',
      promotions: 'Matangazo',
      settings: 'Mipangilio ya Jukwaa',
      signIn: 'Ingia',
      signUpAsAdmin: 'Jisajili kama Msimamizi',
      marketplaceHome: 'Nyumbani Sokoni',
      backMarketplace: 'Rudi Sokoni',
      restaurantPortal: 'Tovuti ya Mgahawa',
      switchAccount: 'Badilisha Akaunti',
      adminConsole: 'Jopo la Msimamizi',
    },
  },
};
