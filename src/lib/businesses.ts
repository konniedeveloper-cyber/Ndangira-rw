export const businessCategories = [
  "Restaurant",
  "Cafe",
  "Stay",
  "Wellness",
  "Essentials",
  "Other",
] as const;

export type BusinessCategory = (typeof businessCategories)[number];
export type City = string;
export const businessAvatars = [
  { id: "ecommerce", emoji: "🛒", background: "#d9efed" },
  { id: "coffee-shop", emoji: "☕", background: "#f7e1d5" },
  { id: "tech-startup", emoji: "🚀", background: "#dce9f2" },
  { id: "eco-friendly", emoji: "♻️", background: "#dceee0" },
  { id: "digital-marketing", emoji: "📣", background: "#f5e6ca" },
  { id: "fitness-studio", emoji: "💪", background: "#f4ddd5" },
  { id: "food-delivery", emoji: "🛵", background: "#f4e3bf" },
  { id: "consulting", emoji: "💡", background: "#f5e9c9" },
  { id: "art-design", emoji: "🎨", background: "#f5dfda" },
  { id: "other", emoji: "🏢", background: "#e5e8f4" },
] as const;

export type BusinessAvatarId = (typeof businessAvatars)[number]["id"];

export function isBusinessAvatarId(value: unknown): value is BusinessAvatarId {
  return businessAvatars.some((avatar) => avatar.id === value);
}

export type Business = {
  id: string;
  isOwner?: boolean;
  name: string;
  category: BusinessCategory;
  customCategory?: string;
  city: City;
  businessAvatarId?: BusinessAvatarId;
  neighborhood?: string;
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
