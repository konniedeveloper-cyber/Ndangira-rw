import type { BusinessAvatarId, BusinessCategory } from "./businesses";
import type { AssetCategory } from "./assets";

export type Language = "en" | "rw";

type TranslationSet = {
  brandTagline: string;
  discover: string;
  explorePlaces: string;
  discoveryModeLabel: string;
  businessesMode: string;
  forSaleMode: string;
  postAsset: string;
  assetOwnerQuestion: string;
  savedPlaces: string;
  exploreByCity: string;
  addPlaceTip: string;
  tipSubtitle: string;
  addAPlace: string;
  madeForRwanda: string;
  listYourBusiness: string;
  guideEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  exploreRwanda: string;
  shortlist: string;
  aLittleCloser: string;
  savedHeading: string;
  exploreHeading: string;
  ownerQuestion: string;
  addItHere: string;
  searchPlaceholder: string;
  chooseCity: string;
  allRwanda: string;
  loadingBusinesses: string;
  loadingAssets: string;
  assetCount: string;
  allPlacesCount: string;
  around: string;
  nearby: string;
  nothingSaved: string;
  noPlaces: string;
  tapToSave: string;
  tryAnotherSearch: string;
  explore: string;
  viewPlace: string;
  removeSaved: string;
  savePlace: string;
  call: string;
  mapPreview: string;
  mapPlaces: string;
  exploreMap: string;
  pins: string;
  mapFailed: string;
  mapStyleLabel: string;
  streetLayer: string;
  greenMapLayer: string;
  useMyLocation: string;
  stopUsingLocation: string;
  youAreHere: string;
  locatingYou: string;
  locationDenied: string;
  locationUnavailable: string;
  locationSearchPlaceholder: string;
  locationSearchLabel: string;
  searchLocation: string;
  locationSearchLoading: string;
  locationSearchNoResults: string;
  locationSearchRateLimited: string;
  locationSearchFailed: string;
  locationDetected: string;
  showOnMap: string;
  distanceAway: string;
  nearbyRadiusLabel: string;
  acrossRwanda: string;
  showing: string;
  localPlace: string;
  localPlaces: string;
  assetListing: string;
  assetListings: string;
  directoryStatsEyebrow: string;
  directoryStatsHeading: string;
  directoryStatsSubtitle: string;
  businessesPinnedStat: string;
  citiesRepresentedStat: string;
  categoriesRepresentedStat: string;
  growCommunity: string;
  listingTitle: string;
  listingSubtitle: string;
  assetCategoryLabels: Record<AssetCategory, string>;
  otherCategoryLabel: string;
  otherCategoryPlaceholder: string;
  assetListingTitle: string;
  assetListingSubtitle: string;
  assetTitle: string;
  assetDescription: string;
  askingPrice: string;
  sellerPhone: string;
  assetPhoto: string;
  assetPhotoHint: string;
  publicPhoneConsent: string;
  contactSeller: string;
  noAssets: string;
  allAssets: string;
  postFirstAsset: string;
  assetLocationTitle: string;
  assetLocationHint: string;
  assetLocationRequired: string;
  assetLocationOutsideRwanda: string;
  assetLocationAccuracy: string;
  businessName: string;
  category: string;
  city: string;
  introduction: string;
  phone: string;
  typicalPrice: string;
  openingHours: string;
  latitude: string;
  longitude: string;
  businessLocationTitle: string;
  businessLocationHint: string;
  businessLocationRequired: string;
  businessLocationOutsideRwanda: string;
  businessLocationAccuracy: string;
  chooseBusinessAvatar: string;
  businessAvatarLabels: Record<BusinessAvatarId, string>;
  businessImage: string;
  businessImageHint: string;
  dropFilePrompt: string;
  dropFileTypeError: string;
  businessImageRequired: string;
  businessImageTooLarge: string;
  businessImageInvalid: string;
  businessUploadTooLarge: string;
  assetImageRequired: string;
  assetImageTooLarge: string;
  assetImageInvalid: string;
  assetUploadTooLarge: string;
  publicPhoneConsentRequired: string;
  rdbCertificate: string;
  rdbCertificateHint: string;
  rdbCertificateTooLarge: string;
  rdbCertificateInvalid: string;
  cancel: string;
  submitListing: string;
  submitAssetListing: string;
  submitting: string;
  submittingAsset: string;
  listingSuccess: string;
  assetListingSuccess: string;
  businessSchemaError: string;
  assetSchemaError: string;
  databaseSetupError: string;
  listingError: string;
  listingsError: string;
  assetListingError: string;
  assetListingsError: string;
  formValidationError: string;
  languageLabel: string;
  lightMode: string;
  darkMode: string;
  zoomIn: string;
  zoomOut: string;
  accountLabel: string;
  loginTitle: string;
  signupTitle: string;
  loginSubtitle: string;
  signupSubtitle: string;
  accountTypeLabel: string;
  personalAccount: string;
  businessAccount: string;
  otherBusinessType: string;
  otherBusinessTypePlaceholder: string;
  name: string;
  email: string;
  password: string;
  loginButton: string;
  signupButton: string;
  signingIn: string;
  creatingAccount: string;
  loggingOut: string;
  passwordRule: string;
  haveAccount: string;
  needAccount: string;
  logout: string;
  loginSuccess: string;
  signupSuccess: string;
  logoutSuccess: string;
  adminDashboard: string;
  adminDashboardTitle: string;
  adminDashboardSubtitle: string;
  backToExplore: string;
  dashboardUsers: string;
  dashboardBusinesses: string;
  dashboardAssets: string;
  dashboardLatestBusinesses: string;
  dashboardBusiness: string;
  dashboardCategory: string;
  dashboardCity: string;
  dashboardOwner: string;
  dashboardNoOwner: string;
  dashboardNoBusinesses: string;
  dashboardLoading: string;
  dashboardError: string;
  deleteBusiness: string;
  deletingBusiness: string;
  confirmDeleteBusiness: string;
  businessDeleteSuccess: string;
  businessDeleteNotFound: string;
  businessDeleteUnavailable: string;
  signInToListBusiness: string;
  authValidationError: string;
  emailInUseError: string;
  invalidCredentialsError: string;
  authUnavailableError: string;
  categories: Record<BusinessCategory | "All", string>;
};

export const translations: Record<Language, TranslationSet> = {
  en: {
    brandTagline: "find your way",
    discover: "Discover",
    explorePlaces: "Explore places",
    discoveryModeLabel: "Browse listings",
    businessesMode: "Businesses",
    forSaleMode: "For sale",
    postAsset: "Post an asset",
    assetOwnerQuestion: "Have an asset to sell?",
    savedPlaces: "Saved places",
    exploreByCity: "EXPLORE BY CITY",
    addPlaceTip: "A good place starts with a good tip.",
    tipSubtitle: "Know a local favourite?",
    addAPlace: "Add a place",
    madeForRwanda: "Made for Rwanda, with care",
    listYourBusiness: "Post a business",
    guideEyebrow: "YOUR LOCAL GUIDE TO RWANDA",
    heroTitle: "Find your place",
    heroSubtitle:
      "New in town or finding somewhere new? Good local places are closer than you think.",
    exploreRwanda: "Explore Rwanda",
    shortlist: "YOUR SHORTLIST",
    aLittleCloser: "A LITTLE CLOSER",
    savedHeading: "Your saved places",
    exploreHeading: "Find what feels right.",
    ownerQuestion: "Own a local business?",
    addItHere: "Add it here",
    searchPlaceholder: "Try “coffee”, “a place to stay”...",
    chooseCity: "Choose a city",
    allRwanda: "All Rwanda",
    loadingBusinesses: "Loading businesses",
    loadingAssets: "Loading assets for sale",
    assetCount: "ASSETS",
    allPlacesCount: "PLACES",
    around: "Around",
    nearby: "Nearby",
    nothingSaved: "Nothing saved just yet",
    noPlaces: "No places found",
    tapToSave: "Use the bookmark on a place to keep it close.",
    tryAnotherSearch: "Try another search or choose a different city.",
    explore: "Explore places",
    viewPlace: "View on the map",
    removeSaved: "Remove from saved places",
    savePlace: "Save",
    call: "Call",
    mapPreview: "Map preview of local businesses",
    mapPlaces: "Places around you",
    exploreMap: "Explore the map",
    pins: "pins",
    mapFailed: "The live map couldn’t load. Check your connection and try again.",
    mapStyleLabel: "Map style",
    streetLayer: "Street map",
    greenMapLayer: "Green map",
    useMyLocation: "Use my location",
    stopUsingLocation: "Stop using location",
    youAreHere: "You are here",
    locatingYou: "Finding your location…",
    locationDenied: "Location access is off. You can still browse Rwanda.",
    locationUnavailable: "We couldn’t find your location. Try again or choose a city.",
    locationSearchPlaceholder: "Where are you? Search a city, neighbourhood or address",
    locationSearchLabel: "Choose a location in Rwanda",
    searchLocation: "Search",
    locationSearchLoading: "Searching Rwanda…",
    locationSearchNoResults: "No locations found in Rwanda. Try a city or neighbourhood.",
    locationSearchRateLimited: "Please wait a moment before searching again.",
    locationSearchFailed: "Location search failed. Try again.",
    locationDetected: "Showing places within 25 km of your selected location.",
    showOnMap: "Show on map",
    distanceAway: "{distance} km away",
    nearbyRadiusLabel: "Within 25 km",
    acrossRwanda: "Across Rwanda",
    showing: "Showing",
    localPlace: "local place",
    localPlaces: "local places",
    assetListing: "asset listing",
    assetListings: "asset listings",
    directoryStatsEyebrow: "A GROWING LOCAL DIRECTORY",
    directoryStatsHeading: "More places to discover.",
    directoryStatsSubtitle:
      "Explore new spots, save favorites, and keep finding your way around Rwanda.",
    businessesPinnedStat: "businesses pinned",
    citiesRepresentedStat: "cities represented",
    categoriesRepresentedStat: "categories represented",
    growCommunity: "GROW WITH YOUR COMMUNITY",
    listingTitle: "Put your place on the map.",
    listingSubtitle: "Help people nearby find the good things you do.",
    assetCategoryLabels: {
      Motorcycle: "Motorcycles",
      Land: "Land",
      Other: "Other asset",
    },
    otherCategoryLabel: "Specify the category",
    otherCategoryPlaceholder: "e.g. Furniture, electronics, livestock",
    assetListingTitle: "Put an asset up for sale.",
    assetListingSubtitle: "Help nearby buyers find it with a photo and an exact map pin.",
    assetTitle: "Listing title",
    assetDescription: "Description",
    askingPrice: "Asking price (RWF)",
    sellerPhone: "Seller contact phone",
    assetPhoto: "Asset photo (required)",
    assetPhotoHint: "Upload a clear photo. JPG, PNG or WebP, up to 3 MB.",
    publicPhoneConsent: "I agree to show my phone number publicly on this listing.",
    contactSeller: "Contact seller",
    noAssets: "No assets for sale yet",
    allAssets: "All assets",
    postFirstAsset: "Post the first asset",
    assetLocationTitle: "Pin the asset's location",
    assetLocationHint: "Click the map or drag the pin to the asset's exact location.",
    assetLocationRequired: "Choose the asset's location on the map before publishing.",
    assetLocationOutsideRwanda: "That point is outside Rwanda. Move the pin inside the country.",
    assetLocationAccuracy: "GPS accuracy is about ±{meters} m. Adjust the pin to the asset's exact location if needed.",
    businessName: "Business name",
    category: "Category",
    city: "City",
    introduction: "A short introduction",
    phone: "Contact phone",
    typicalPrice: "Typical price",
    openingHours: "Opening hours",
    latitude: "Latitude",
    longitude: "Longitude",
    businessLocationTitle: "Pin your business on the map",
    businessLocationHint: "We’ll locate you to start. Click the map or drag the pin to your exact entrance.",
    businessLocationRequired: "Choose your business location on the map before publishing.",
    businessLocationOutsideRwanda: "That point is outside Rwanda. Move the pin inside the country.",
    businessLocationAccuracy: "GPS accuracy is about ±{meters} m. Adjust the pin to your exact entrance if needed.",
    chooseBusinessAvatar: "Choose your business profile",
    businessAvatarLabels: {
      ecommerce: "E-commerce",
      "coffee-shop": "Coffee shop",
      "tech-startup": "Tech startup",
      "eco-friendly": "Eco-friendly",
      "digital-marketing": "Digital marketing",
      "fitness-studio": "Fitness studio",
      "food-delivery": "Food delivery",
      consulting: "Consulting",
      "art-design": "Art & design",
      other: "Other business",
    },
    businessImage: "Business photo (required)",
    businessImageHint: "Upload a photo for your public listing. JPG, PNG or WebP, up to 3 MB.",
    dropFilePrompt: "Drop a file here, or choose one below.",
    dropFileTypeError: "That file type isn’t supported. Choose a supported file.",
    businessImageRequired: "Choose a business photo before submitting your listing.",
    businessImageTooLarge: "The business photo must be 3 MB or smaller.",
    businessImageInvalid: "Upload a valid JPG, PNG or WebP photo.",
    businessUploadTooLarge: "The photo and certificate together exceed the upload limit. Reduce the file sizes and try again.",
    assetImageRequired: "Choose an asset photo before submitting your listing.",
    assetImageTooLarge: "The asset photo must be 3 MB or smaller.",
    assetImageInvalid: "Upload a valid JPG, PNG or WebP photo.",
    assetUploadTooLarge: "The asset photo exceeds the upload limit. Reduce its size and try again.",
    publicPhoneConsentRequired: "Agree to show your phone number publicly before publishing.",
    rdbCertificate: "RDB registration certificate (optional during development)",
    rdbCertificateHint: "PDF, JPG, PNG or WebP, up to 4 MB. Kept private and not shown on your public listing.",
    rdbCertificateTooLarge: "The RDB certificate must be 4 MB or smaller.",
    rdbCertificateInvalid: "Upload a valid PDF, JPG, PNG or WebP certificate.",
    cancel: "Cancel",
    submitListing: "Add my business",
    submitAssetListing: "Publish asset",
    submitting: "Adding your place…",
    submittingAsset: "Publishing asset…",
    listingSuccess: "Your business is now on the map. Thanks for being part of Ndangira!",
    assetListingSuccess: "Your asset is now pinned in For sale. Buyers nearby can find it.",
    businessSchemaError: "The server is using an outdated business schema. Restart the development server and try again.",
    assetSchemaError: "The server is using an outdated asset schema. Restart the development server and try again.",
    databaseSetupError: "You’re creating the database connection. Add MONGODB_URI when it’s ready to publish listings.",
    listingError: "Your listing could not be saved. Please try again.",
    listingsError: "Business listings could not be loaded.",
    assetListingError: "Your asset listing could not be saved. Please try again.",
    assetListingsError: "Asset listings could not be loaded.",
    formValidationError: "Check the required details and try again.",
    languageLabel: "Switch language to Kinyarwanda",
    lightMode: "Switch to light mode",
    darkMode: "Switch to dark mode",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    accountLabel: "My account",
    loginTitle: "Welcome back",
    signupTitle: "Create your account",
    loginSubtitle: "Sign in to save places and manage your account.",
    signupSubtitle: "Create an account to get started with Ndangira.",
    accountTypeLabel: "Account type",
    personalAccount: "Personal",
    businessAccount: "Business",
    otherBusinessType: "What kind of business is it?",
    otherBusinessTypePlaceholder: "e.g. Tailoring, plumbing, childcare",
    name: "Your name",
    email: "Email address",
    password: "Password",
    loginButton: "Log in",
    signupButton: "Create account",
    signingIn: "Signing in…",
    creatingAccount: "Creating account…",
    loggingOut: "Logging out…",
    passwordRule: "Use at least 10 characters.",
    haveAccount: "Already have an account?",
    needAccount: "New to Ndangira?",
    logout: "Log out",
    loginSuccess: "You’re signed in.",
    signupSuccess: "Your account has been created.",
    logoutSuccess: "You’ve been signed out.",
    adminDashboard: "Admin dashboard",
    adminDashboardTitle: "Admin dashboard",
    adminDashboardSubtitle: "Monitor accounts and listings across Ndangira.",
    backToExplore: "Back to explore",
    dashboardUsers: "Registered users",
    dashboardBusinesses: "Active businesses",
    dashboardAssets: "Active assets",
    dashboardLatestBusinesses: "Business listings",
    dashboardBusiness: "Business",
    dashboardCategory: "Category",
    dashboardCity: "City",
    dashboardOwner: "Owner",
    dashboardNoOwner: "No owner assigned",
    dashboardNoBusinesses: "No business listings yet.",
    dashboardLoading: "Loading dashboard…",
    dashboardError: "Could not load the dashboard. Try again.",
    deleteBusiness: "Delete",
    deletingBusiness: "Deleting…",
    confirmDeleteBusiness: 'Delete "{name}"? This cannot be undone.',
    businessDeleteSuccess: "Business listing deleted.",
    businessDeleteNotFound: "This listing is no longer available or you cannot delete it.",
    businessDeleteUnavailable: "Could not delete the business listing. Try again.",
    signInToListBusiness: "Sign in to publish a listing.",
    authValidationError: "Check your details. Passwords must be at least 10 characters.",
    emailInUseError: "An account with that email already exists. Try logging in.",
    invalidCredentialsError: "Email or password is incorrect.",
    authUnavailableError: "Account services are unavailable right now. Please try again.",
    categories: {
      All: "All places",
      Restaurant: "Restaurants",
      Cafe: "Cafes",
      Stay: "Places to stay",
      Wellness: "Wellness",
      Essentials: "Essentials",
      Other: "Other",
    },
  },
  rw: {
    brandTagline: "shaka aho ujya",
    discover: "Menya",
    explorePlaces: "Shakisha ahantu",
    discoveryModeLabel: "Shakisha amatangazo",
    businessesMode: "Ubucuruzi",
    forSaleMode: "Ibigurishwa",
    postAsset: "Shyiraho icyo ugurisha",
    assetOwnerQuestion: "Ufite icyo ushaka kugurisha?",
    savedPlaces: "Ahantu wabitswe",
    exploreByCity: "SHAKISHA MU MIJYI",
    addPlaceTip: "Ahantu heza hatangirira ku nama nziza.",
    tipSubtitle: "Uzi ahantu heza ho mu gace?",
    addAPlace: "Ongeraho ahantu",
    madeForRwanda: "Byakorewe u Rwanda, tubikunze",
    listYourBusiness: "Shyiraho ubucuruzi",
    guideEyebrow: "UMUYOBOZI WAWE MU RWANDA",
    heroTitle: "Shaka ahakunogeye",
    heroSubtitle:
      "Waba uri mushya aha cyangwa ushaka ahandi hashya? Ahantu heza ho mu gace hakwegereye.",
    exploreRwanda: "Shakisha u Rwanda",
    shortlist: "AHANTU WABITSE",
    aLittleCloser: "AHANTU HAKWEGERANYE",
    savedHeading: "Ahantu wabitswe",
    exploreHeading: "Shaka ahakunogeye.",
    ownerQuestion: "Ufite ubucuruzi muri aka gace?",
    addItHere: "Bwandikishe hano",
    searchPlaceholder: "Shakisha cafe cyangwa aho kurara...",
    chooseCity: "Hitamo umujyi",
    allRwanda: "Rwanda yose",
    loadingBusinesses: "Turimo gushaka ubucuruzi",
    loadingAssets: "Turimo gushaka ibigurishwa",
    assetCount: "IBIGURISHWA",
    allPlacesCount: "AHANTU",
    around: "Hafi ya",
    nearby: "Hafi",
    nothingSaved: "Nta hantu urabika",
    noPlaces: "Nta hantu habonetse",
    tapToSave: "Kanda akamenyetso ko kubika kugira ngo uhafate.",
    tryAnotherSearch: "Gerageza gushakisha ukundi cyangwa uhitemo undi mujyi.",
    explore: "Shakisha ahantu",
    viewPlace: "Reba ku ikarita",
    removeSaved: "Kuraho mu hantu wabitswe",
    savePlace: "Bika",
    call: "Hamagara",
    mapPreview: "Ikarita y'ahantu ho mu gace",
    mapPlaces: "Ahantu hakwegereye",
    exploreMap: "Shakisha ku ikarita",
    pins: "ahantu",
    mapFailed: "Ikarita ntiyafungutse. Reba interineti wongere ugerageze.",
    mapStyleLabel: "Uburyo bw'ikarita",
    streetLayer: "Ikarita isanzwe",
    greenMapLayer: "Ikarita y'icyatsi",
    useMyLocation: "Koresha aho ndi",
    stopUsingLocation: "Hagarika gukoresha aho uri",
    youAreHere: "Ni wowe uri hano",
    locatingYou: "Turi gushakisha aho uri…",
    locationDenied: "Kwemerera aho uri byahagaritswe. Uracyashobora gushakisha mu Rwanda.",
    locationUnavailable: "Ntitugeze aho uri. Ongera ugerageze cyangwa uhitemo umujyi.",
    locationSearchPlaceholder: "Uri he? Shakisha umujyi, agace cyangwa aderesi",
    locationSearchLabel: "Hitamo aho uri mu Rwanda",
    searchLocation: "Shakisha",
    locationSearchLoading: "Turashakisha mu Rwanda…",
    locationSearchNoResults: "Nta hantu habonetse mu Rwanda. Gerageza umujyi cyangwa agace.",
    locationSearchRateLimited: "Tegereza gato mbere yo kongera gushakisha.",
    locationSearchFailed: "Gushakisha aho uri byanze. Ongera ugerageze.",
    locationDetected: "Turakwereka ahantu haregereye aho wahisemo, mu ntera ya km 25.",
    showOnMap: "Erekana ku ikarita",
    distanceAway: "km {distance} uvuye aha",
    nearbyRadiusLabel: "Mu ntera ya km 25",
    acrossRwanda: "Mu Rwanda hose",
    showing: "Ahagaragara",
    localPlace: "ahantu ho mu gace",
    localPlaces: "ahantu ho mu gace",
    assetListing: "igicuruzwa kigurishwa",
    assetListings: "ibicuruzwa bigurishwa",
    directoryStatsEyebrow: "URUTONDE RW'AHANTU RUGENDA RWAGUKA",
    directoryStatsHeading: "Menya ahandi hantu hashya.",
    directoryStatsSubtitle:
      "Shakisha ahantu hashya, ubike ukunda, ukomeze kumenya u Rwanda.",
    businessesPinnedStat: "ubucuruzi ku ikarita",
    citiesRepresentedStat: "imijyi irimo ubucuruzi",
    categoriesRepresentedStat: "ibyiciro by'ubucuruzi",
    growCommunity: "KURANA N'ABATURAGE",
    listingTitle: "Shyira ahantu hawe ku ikarita.",
    listingSubtitle: "Fasha abari hafi kumenya ibyo ukora neza.",
    assetCategoryLabels: {
      Motorcycle: "Amamoto",
      Land: "Ubutaka",
      Other: "Ikindi",
    },
    otherCategoryLabel: "Andika icyiciro",
    otherCategoryPlaceholder: "Urugero: Ibikoresho byo mu nzu, ibikoresho by'ikoranabuhanga, amatungo",
    assetListingTitle: "Shyira icyo ugurisha ku ikarita.",
    assetListingSubtitle: "Fasha abaguzi bakwegereye kukibona ukoresheje ifoto n'aho kiri.",
    assetTitle: "Izina ry'icyo ugurisha",
    assetDescription: "Ibisobanuro",
    askingPrice: "Igiciro usaba (RWF)",
    sellerPhone: "Nimero ya telefone y'ugurisha",
    assetPhoto: "Ifoto y'icyo ugurisha (irakenewe)",
    assetPhotoHint: "Shyiraho ifoto igaragaza neza. JPG, PNG cyangwa WebP, kugeza kuri 3 MB.",
    publicPhoneConsent: "Nemeye ko nimero yanjye ya telefone igaragara kuri iri tangazo.",
    contactSeller: "Hamagara ugurisha",
    noAssets: "Nta bicuruzwa biragurishwa",
    allAssets: "Ibigurishwa byose",
    postFirstAsset: "Shyiraho icyo ugurisha bwa mbere",
    assetLocationTitle: "Shyira aho icyo ugurisha kiri ku ikarita",
    assetLocationHint: "Kanda ku ikarita cyangwa ukurure akamenyetso ugashyire aho icyo ugurisha kiri.",
    assetLocationRequired: "Shyira akamenyetso k'aho icyo ugurisha kiri mbere yo gutangaza.",
    assetLocationOutsideRwanda: "Aho wahisemo si mu Rwanda. Himura akamenyetso ugashyire mu gihugu.",
    assetLocationAccuracy: "Aho uri hagaragajwe neza hafi ya metero {meters}. Niba bikenewe, hindura akamenyetso ukagishyira aho icyo ugurisha kiri.",
    businessName: "Izina ry'ubucuruzi",
    category: "Icyiciro",
    city: "Umujyi",
    introduction: "Ibisobanuro bigufi",
    phone: "Nimero ya telefone",
    typicalPrice: "Igiciro gisanzwe",
    openingHours: "Amasaha yo gufungura",
    latitude: "Latitude",
    longitude: "Longitude",
    businessLocationTitle: "Shyira akamenyetso k'ubucuruzi ku ikarita",
    businessLocationHint: "Tuzabanza gushaka aho uri. Kanda ku ikarita cyangwa ukurure akamenyetso ugishyire ku muryango w'ubucuruzi.",
    businessLocationRequired: "Shyira akamenyetso k'aho ubucuruzi buri mbere yo kubutangaza.",
    businessLocationOutsideRwanda: "Aho wahisemo si mu Rwanda. Himura akamenyetso ugashyire mu gihugu.",
    businessLocationAccuracy: "Aho uri hagaragajwe neza hafi ya metero {meters}. Niba bikenewe, hindura akamenyetso ukagishyira ku muryango w'ubucuruzi.",
    chooseBusinessAvatar: "Hitamo umwirondoro w'ubucuruzi",
    businessAvatarLabels: {
      ecommerce: "Ubucuruzi bwo kuri interineti",
      "coffee-shop": "Ikawa",
      "tech-startup": "Ikoranabuhanga",
      "eco-friendly": "Kurengera ibidukikije",
      "digital-marketing": "Kwamamaza kuri interineti",
      "fitness-studio": "Siporo",
      "food-delivery": "Gutanga amafunguro",
      consulting: "Ubujyanama",
      "art-design": "Ubuhanzi n'ibishushanyo",
      other: "Ubundi bucuruzi",
    },
    businessImage: "Ifoto y'ubucuruzi (irakenewe)",
    businessImageHint: "Shyiraho ifoto igaragara ku rutonde rusange. JPG, PNG cyangwa WebP, kugeza kuri 3 MB.",
    dropFilePrompt: "Rekura dosiye hano cyangwa uhitemo iyo hasi.",
    dropFileTypeError: "Ubwoko bw'iyi dosiye ntibwemerewe. Hitamo dosiye yemewe.",
    businessImageRequired: "Hitamo ifoto y'ubucuruzi mbere yo kohereza.",
    businessImageTooLarge: "Ifoto y'ubucuruzi ntigomba kurenza 3 MB.",
    businessImageInvalid: "Shyiraho ifoto yemewe ya JPG, PNG cyangwa WebP.",
    businessUploadTooLarge: "Ifoto n'icyemezo birenze ingano yemewe. Gabanya dosiye wongere ugerageze.",
    assetImageRequired: "Hitamo ifoto y'icyo ugurisha mbere yo kohereza.",
    assetImageTooLarge: "Ifoto y'icyo ugurisha ntigomba kurenza 3 MB.",
    assetImageInvalid: "Shyiraho ifoto yemewe ya JPG, PNG cyangwa WebP.",
    assetUploadTooLarge: "Ifoto y'icyo ugurisha irenze ingano yemewe. Gabanya dosiye wongere ugerageze.",
    publicPhoneConsentRequired: "Emera ko nimero yawe igaragara mbere yo gutangaza.",
    rdbCertificate: "Icyemezo cy'ubucuruzi cya RDB (ntikirakenewe ubu)",
    rdbCertificateHint: "PDF, JPG, PNG cyangwa WebP, kugeza kuri 4 MB. Kibikwa mu ibanga kandi ntikigaragara ku rutonde rusange.",
    rdbCertificateTooLarge: "Icyemezo cya RDB ntigomba kurenza 4 MB.",
    rdbCertificateInvalid: "Shyiramo icyemezo cya PDF, JPG, PNG cyangwa WebP cyemewe.",
    cancel: "Hagarika",
    submitListing: "Andikisha ubucuruzi",
    submitAssetListing: "Tangaza icyo ugurisha",
    submitting: "Birimo kongerwaho…",
    submittingAsset: "Birimo gutangazwa…",
    listingSuccess: "Ubucuruzi bwawe buri ku ikarita. Urakoze kuba uri kumwe na Ndangira!",
    assetListingSuccess: "Icyo ugurisha cyashyizwe ku ikarita. Abaguzi bakwegereye bashobora kukibona.",
    businessSchemaError: "Seriveri iracyakoresha imiterere ishaje y'ubucuruzi. Ongera utangize porogaramu hanyuma wongere ugerageze.",
    assetSchemaError: "Seriveri iracyakoresha imiterere ishaje y'ibicuruzwa. Ongera utangize porogaramu hanyuma wongere ugerageze.",
    databaseSetupError: "Urimo gutegura ububiko bw'amakuru. Ongeraho MONGODB_URI nibumara kwitegura kugira ngo utangaze ahantu.",
    listingError: "Ntibyashobotse kubika ubucuruzi. Ongera ugerageze.",
    listingsError: "Ntibyashobotse kubona ahantu handitswe.",
    assetListingError: "Ntibyashobotse gutangaza icyo ugurisha. Ongera ugerageze.",
    assetListingsError: "Ntibyashobotse kubona ibigurishwa.",
    formValidationError: "Reba amakuru asabwa wongere ugerageze.",
    languageLabel: "Hindura ururimi ujye mu Cyongereza",
    lightMode: "Koresha isura y'umucyo",
    darkMode: "Koresha isura y'umwijima",
    zoomIn: "Ibugure ikarita",
    zoomOut: "Gabanya ikarita",
    accountLabel: "Konti yanjye",
    loginTitle: "Murakaza neza nanone",
    signupTitle: "Fungura konti yawe",
    loginSubtitle: "Injira kugira ngo ubike ahantu kandi ucunge konti yawe.",
    signupSubtitle: "Fungura konti utangire gukoresha Ndangira.",
    otherBusinessType: "Ubucuruzi ni ubuhe?",
    otherBusinessTypePlaceholder: "Urugero: Kudoda, amazi cyangwa kwita ku bana",
    accountTypeLabel: "Ubwoko bwa konti",
    personalAccount: "Umuntu ku giti cye",
    businessAccount: "Ubucuruzi",
    name: "Amazina yawe",
    email: "Imeyili",
    password: "Ijambo ry'ibanga",
    loginButton: "Injira",
    signupButton: "Fungura konti",
    signingIn: "Urimo kwinjira…",
    creatingAccount: "Konti irimo gufungurwa…",
    loggingOut: "Urimo gusohoka…",
    passwordRule: "Koresha inyuguti nibura 10.",
    haveAccount: "Usanzwe ufite konti?",
    needAccount: "Uri mushya kuri Ndangira?",
    logout: "Sohoka",
    loginSuccess: "Winjiye neza.",
    signupSuccess: "Konti yawe yafunguwe.",
    logoutSuccess: "Wasohotse neza.",
    adminDashboard: "Imbonerahamwe y'ubuyobozi",
    adminDashboardTitle: "Ubuyobozi",
    adminDashboardSubtitle: "Kurikirana konti n'amatangazo bya Ndangira.",
    backToExplore: "Subira ku gushakisha",
    dashboardUsers: "Abakoresha biyandikishije",
    dashboardBusinesses: "Ubucuruzi bukora",
    dashboardAssets: "Ibyagurishwa bikora",
    dashboardLatestBusinesses: "Amatangazo y'ubucuruzi",
    dashboardBusiness: "Ubucuruzi",
    dashboardCategory: "Icyiciro",
    dashboardCity: "Umujyi",
    dashboardOwner: "Nyirabwo",
    dashboardNoOwner: "Nta nyirabwo ugaragajwe",
    dashboardNoBusinesses: "Nta matangazo y'ubucuruzi arahari.",
    dashboardLoading: "Turimo gufungura ubuyobozi…",
    dashboardError: "Ntibyashobotse gufungura ubuyobozi. Ongera ugerageze.",
    deleteBusiness: "Siba",
    deletingBusiness: "Birimo gusibwa…",
    confirmDeleteBusiness: 'Siba "{name}"? Ntibishobora gusubirwaho.',
    businessDeleteSuccess: "Itangazo ry'ubucuruzi ryasibwe.",
    businessDeleteNotFound: "Iri tangazo ntirikiboneka cyangwa ntushobora kurisiba.",
    businessDeleteUnavailable: "Ntibyashobotse gusiba itangazo. Ongera ugerageze.",
    signInToListBusiness: "Injira kugira ngo ushyireho itangazo.",
    authValidationError: "Reba amakuru yawe. Ijambo ry'ibanga rigomba kugira inyuguti nibura 10.",
    emailInUseError: "Konti ikoresha iyi meyili isanzwe ihari. Gerageza kwinjira.",
    invalidCredentialsError: "Imeyili cyangwa ijambo ry'ibanga si byo.",
    authUnavailableError: "Serivisi za konti ntiziboneka ubu. Ongera ugerageze.",
    categories: {
      All: "Ahantu hose",
      Restaurant: "Amaresitora",
      Cafe: "Amakafe",
      Stay: "Aho kurara",
      Wellness: "Ubuzima bwiza",
      Essentials: "Iby'ibanze",
      Other: "Ibindi",
    },
  },
};
