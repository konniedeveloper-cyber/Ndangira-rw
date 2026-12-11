import type { BusinessCategory } from "./businesses";

export type Language = "en" | "rw";

type TranslationSet = {
  brandTagline: string;
  discover: string;
  explorePlaces: string;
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
  sampleNotice: string;
  previewFallback: string;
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
  directions: string;
  call: string;
  mapPreview: string;
  mapPlaces: string;
  exploreMap: string;
  pins: string;
  mapKeyNeeded: string;
  mapFailed: string;
  acrossRwanda: string;
  showing: string;
  localPlace: string;
  localPlaces: string;
  growCommunity: string;
  listingTitle: string;
  listingSubtitle: string;
  businessName: string;
  category: string;
  city: string;
  neighborhood: string;
  introduction: string;
  phone: string;
  typicalPrice: string;
  openingHours: string;
  latitude: string;
  longitude: string;
  coordinateHint: string;
  cancel: string;
  submitListing: string;
  submitting: string;
  listingSuccess: string;
  databaseSetupError: string;
  listingError: string;
  listingsError: string;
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
    savedPlaces: "Saved places",
    exploreByCity: "EXPLORE BY CITY",
    addPlaceTip: "A good place starts with a good tip.",
    tipSubtitle: "Know a local favourite?",
    addAPlace: "Add a place",
    madeForRwanda: "Made for Rwanda, with care",
    listYourBusiness: "List your business",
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
    sampleNotice: "You’re viewing sample places. Connect MongoDB later to save and publish real listings.",
    previewFallback: "Showing the available preview instead.",
    allPlacesCount: "PLACES",
    around: "Around",
    nearby: "Nearby",
    nothingSaved: "Nothing saved just yet",
    noPlaces: "No places found",
    tapToSave: "Tap the heart on a place to keep it close.",
    tryAnotherSearch: "Try another search or choose a different city.",
    explore: "Explore places",
    viewPlace: "View on the map",
    removeSaved: "Remove from saved places",
    savePlace: "Save",
    directions: "Directions",
    call: "Call",
    mapPreview: "Map preview of local businesses",
    mapPlaces: "Places around you",
    exploreMap: "Explore the map",
    pins: "pins",
    mapKeyNeeded: "Map preview · Google Maps key needed for live map",
    mapFailed: "Map preview · Google Maps couldn’t load",
    acrossRwanda: "Across Rwanda",
    showing: "Showing",
    localPlace: "local place",
    localPlaces: "local places",
    growCommunity: "GROW WITH YOUR COMMUNITY",
    listingTitle: "Put your place on the map.",
    listingSubtitle: "Help people nearby find the good things you do.",
    businessName: "Business name",
    category: "Category",
    city: "City",
    neighborhood: "Neighbourhood",
    introduction: "A short introduction",
    phone: "Contact phone",
    typicalPrice: "Typical price",
    openingHours: "Opening hours",
    latitude: "Latitude",
    longitude: "Longitude",
    coordinateHint: "Use your Google Maps coordinates to place your business accurately in Rwanda.",
    cancel: "Cancel",
    submitListing: "Add my business",
    submitting: "Adding your place…",
    listingSuccess: "Your business is now on the map. Thanks for being part of Ndangira!",
    databaseSetupError: "You’re creating the database connection. Add MONGODB_URI when it’s ready to publish listings.",
    listingError: "Your listing could not be saved. Please try again.",
    listingsError: "Business listings could not be loaded.",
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
    },
  },
  rw: {
    brandTagline: "shaka aho ujya",
    discover: "Menya",
    explorePlaces: "Shakisha ahantu",
    savedPlaces: "Ahantu wabitswe",
    exploreByCity: "SHAKISHA MU MIJYI",
    addPlaceTip: "Ahantu heza hatangirira ku nama nziza.",
    tipSubtitle: "Uzi ahantu heza ho mu gace?",
    addAPlace: "Ongeraho ahantu",
    madeForRwanda: "Byakorewe u Rwanda, tubikunze",
    listYourBusiness: "Andikisha ubucuruzi",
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
    sampleNotice: "Urimo kubona ingero z'ahantu. Uzahuza MongoDB nyuma kugira ngo ubike kandi utangaze ahantu nyakuri.",
    previewFallback: "Dore amakuru y'igerageza ahari.",
    allPlacesCount: "AHANTU",
    around: "Hafi ya",
    nearby: "Hafi",
    nothingSaved: "Nta hantu urabika",
    noPlaces: "Nta hantu habonetse",
    tapToSave: "Kanda umutima uri ku hantu kugira ngo uhafate.",
    tryAnotherSearch: "Gerageza gushakisha ukundi cyangwa uhitemo undi mujyi.",
    explore: "Shakisha ahantu",
    viewPlace: "Reba ku ikarita",
    removeSaved: "Kuraho mu hantu wabitswe",
    savePlace: "Bika",
    directions: "Icyerekezo",
    call: "Hamagara",
    mapPreview: "Ikarita y'ahantu ho mu gace",
    mapPlaces: "Ahantu hakwegereye",
    exploreMap: "Shakisha ku ikarita",
    pins: "ahantu",
    mapKeyNeeded: "Ikarita y'igerageza · Google Maps API key irakenewe",
    mapFailed: "Ikarita y'igerageza · Google Maps ntiyafungutse",
    acrossRwanda: "Mu Rwanda hose",
    showing: "Ahagaragara",
    localPlace: "ahantu ho mu gace",
    localPlaces: "ahantu ho mu gace",
    growCommunity: "KURANA N'ABATURAGE",
    listingTitle: "Shyira ahantu hawe ku ikarita.",
    listingSubtitle: "Fasha abari hafi kumenya ibyo ukora neza.",
    businessName: "Izina ry'ubucuruzi",
    category: "Icyiciro",
    city: "Umujyi",
    neighborhood: "Agace",
    introduction: "Ibisobanuro bigufi",
    phone: "Nimero ya telefone",
    typicalPrice: "Igiciro gisanzwe",
    openingHours: "Amasaha yo gufungura",
    latitude: "Latitude",
    longitude: "Longitude",
    coordinateHint: "Koresha aho ubucuruzi bwawe buri kuri Google Maps kugira ngo ubushyire neza ku ikarita y'u Rwanda.",
    cancel: "Hagarika",
    submitListing: "Andikisha ubucuruzi",
    submitting: "Birimo kongerwaho…",
    listingSuccess: "Ubucuruzi bwawe buri ku ikarita. Urakoze kuba uri kumwe na Ndangira!",
    databaseSetupError: "Urimo gutegura ububiko bw'amakuru. Ongeraho MONGODB_URI nibumara kwitegura kugira ngo utangaze ahantu.",
    listingError: "Ntibyashobotse kubika ubucuruzi. Ongera ugerageze.",
    listingsError: "Ntibyashobotse kubona ahantu handitswe.",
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
    },
  },
};
