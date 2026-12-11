export const businessCategories = [
  "Restaurant",
  "Cafe",
  "Stay",
  "Wellness",
  "Essentials",
] as const;

export type BusinessCategory = (typeof businessCategories)[number];
export type City = "Kigali" | "Musanze" | "Huye";

export type Business = {
  id: string;
  name: string;
  category: BusinessCategory;
  city: City;
  neighborhood: string;
  description: string;
  image: string;
  rating: number;
  reviewCount: number;
  hours: string;
  price: string;
  phone: string;
  latitude: number;
  longitude: number;
};

export const categoryImages: Record<BusinessCategory, string> = {
  Restaurant:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=960&q=85",
  Cafe: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=960&q=85",
  Stay: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=960&q=85",
  Wellness:
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=960&q=85",
  Essentials:
    "https://images.unsplash.com/photo-1604719312566-8912e9c8a213?auto=format&fit=crop&w=960&q=85",
};

export const sampleBusinesses: Business[] = [
  {
    id: "umucyo-kitchen",
    name: "Umucyo Kitchen",
    category: "Restaurant",
    city: "Kigali",
    neighborhood: "Kiyovu",
    description: "Rwandan favourites, made with ingredients from local farms.",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=960&q=85",
    rating: 4.9,
    reviewCount: 128,
    hours: "Open until 10 PM",
    price: "RWF 8k–15k",
    phone: "+250 788 120 430",
    latitude: -1.9448,
    longitude: 30.0615,
  },
  {
    id: "the-nest-kigali",
    name: "The Nest Kigali",
    category: "Stay",
    city: "Kigali",
    neighborhood: "Kacyiru",
    description: "A welcoming little hideaway close to the city centre.",
    image:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=960&q=85",
    rating: 4.8,
    reviewCount: 96,
    hours: "Check-in from 2 PM",
    price: "From RWF 48k",
    phone: "+250 788 201 524",
    latitude: -1.9274,
    longitude: 30.0921,
  },
  {
    id: "ikawa-house",
    name: "Ikawa House",
    category: "Cafe",
    city: "Kigali",
    neighborhood: "Kimihurura",
    description: "Freshly roasted Rwandan coffee and slow, sunny mornings.",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=960&q=85",
    rating: 4.7,
    reviewCount: 84,
    hours: "Open until 8 PM",
    price: "RWF 2k–6k",
    phone: "+250 788 456 107",
    latitude: -1.9546,
    longitude: 30.0857,
  },
  {
    id: "imizi-wellness",
    name: "Imizi Wellness",
    category: "Wellness",
    city: "Kigali",
    neighborhood: "Nyarutarama",
    description: "Thoughtful massages and a quiet place to reset.",
    image:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=960&q=85",
    rating: 4.9,
    reviewCount: 63,
    hours: "Open until 7 PM",
    price: "From RWF 25k",
    phone: "+250 788 953 618",
    latitude: -1.9391,
    longitude: 30.1053,
  },
  {
    id: "akagera-market",
    name: "Akagera Market",
    category: "Essentials",
    city: "Kigali",
    neighborhood: "Remera",
    description: "Everyday groceries and locally made pantry staples.",
    image:
      "https://images.unsplash.com/photo-1604719312566-8912e9c8a213?auto=format&fit=crop&w=960&q=85",
    rating: 4.6,
    reviewCount: 41,
    hours: "Open until 9 PM",
    price: "Everyday prices",
    phone: "+250 788 640 382",
    latitude: -1.9667,
    longitude: 30.1112,
  },
  {
    id: "volcano-view-lodge",
    name: "Volcano View Lodge",
    category: "Stay",
    city: "Musanze",
    neighborhood: "Kinigi",
    description: "A restful base for exploring the Virunga mountains.",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=960&q=85",
    rating: 4.9,
    reviewCount: 112,
    hours: "Open all day",
    price: "From RWF 72k",
    phone: "+250 788 724 519",
    latitude: -1.4734,
    longitude: 29.5751,
  },
  {
    id: "amahoro-cafe",
    name: "Amahoro Cafe",
    category: "Cafe",
    city: "Huye",
    neighborhood: "Ngoma",
    description: "Good coffee, homemade pastries and a warm welcome.",
    image:
      "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=960&q=85",
    rating: 4.8,
    reviewCount: 37,
    hours: "Open until 6 PM",
    price: "RWF 1k–5k",
    phone: "+250 788 230 871",
    latitude: -2.5961,
    longitude: 29.7397,
  },
];
