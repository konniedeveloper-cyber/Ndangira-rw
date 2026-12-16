export const assetCategories = ["Motorcycle", "Land", "Other"] as const;

export type AssetCategory = (typeof assetCategories)[number];

export type AssetListing = {
  id: string;
  title: string;
  category: AssetCategory;
  customCategory?: string;
  city: string;
  description: string;
  askingPrice: string;
  phone: string;
  image: string;
  latitude: number;
  longitude: number;
};

export const assetCategoryEmojis: Record<AssetCategory, string> = {
  Motorcycle: "🏍️",
  Land: "🌱",
  Other: "📦",
};
