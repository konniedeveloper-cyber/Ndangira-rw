import { model, models, Schema, type Model } from "mongoose";
import type { BusinessCategory, City } from "@/lib/businesses";

export type BusinessRecord = {
  name: string;
  category: BusinessCategory;
  city: City;
  neighborhood: string;
  description: string;
  image: string;
  phone: string;
  hours: string;
  price: string;
  rating: number;
  reviewCount: number;
  status: "active";
  location: {
    type: "Point";
    coordinates: [number, number];
  };
};

const businessSchema = new Schema<BusinessRecord>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      enum: ["Restaurant", "Cafe", "Stay", "Wellness", "Essentials"],
      required: true,
    },
    city: { type: String, enum: ["Kigali", "Musanze", "Huye"], required: true },
    neighborhood: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    image: { type: String, required: true },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    hours: { type: String, required: true, trim: true, maxlength: 80 },
    price: { type: String, required: true, trim: true, maxlength: 50 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    status: { type: String, enum: ["active"], default: "active" },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: { type: [Number], required: true },
    },
  },
  { timestamps: true },
);

businessSchema.index({ location: "2dsphere" });

export const BusinessModel =
  (models.Business as Model<BusinessRecord> | undefined) ??
  model<BusinessRecord>("Business", businessSchema);
