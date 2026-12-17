import { model, models, Schema, type Model, type Types } from "mongoose";
import {
  businessAvatars,
  businessCategories,
  type BusinessAvatarId,
  type BusinessCategory,
  type City,
} from "@/lib/businesses";

export type BusinessImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export type BusinessRecord = {
  ownerId?: Types.ObjectId;
  name: string;
  category: BusinessCategory;
  customCategory?: string;
  city: City;
  businessAvatarId?: BusinessAvatarId;
  neighborhood?: string;
  description: string;
  image: string;
  phone: string;
  hours: string;
  price: string;
  rating: number;
  reviewCount: number;
  status: "active";
  businessImageData?: Buffer;
  businessImageContentType?: BusinessImageMimeType;
  rdbCertificateData?: Buffer;
  rdbCertificateContentType?: string;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
};

const businessSchema = new Schema<BusinessRecord>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      enum: businessCategories,
      required: true,
    },
    customCategory: { type: String, trim: true, maxlength: 60 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    businessAvatarId: {
      type: String,
      enum: businessAvatars.map((avatar) => avatar.id),
      default: "ecommerce",
    },
    neighborhood: { type: String, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    image: { type: String, required: true },
    businessImageData: { type: Buffer, select: false },
    businessImageContentType: {
      type: String,
      enum: ["image/jpeg", "image/png", "image/webp"],
      select: false,
    },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    hours: { type: String, required: true, trim: true, maxlength: 80 },
    price: { type: String, required: true, trim: true, maxlength: 50 },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    status: { type: String, enum: ["active"], default: "active" },
    rdbCertificateData: { type: Buffer, select: false },
    rdbCertificateContentType: {
      type: String,
      enum: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
      select: false,
    },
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

const existingBusinessModel = models.Business as Model<BusinessRecord> | undefined;
const existingAvatarEnum = existingBusinessModel?.schema.path("businessAvatarId")?.options.enum;
const existingCategoryEnum = existingBusinessModel?.schema.path("category")?.options.enum;
const hasOutdatedSchema =
  existingBusinessModel &&
  (existingBusinessModel.schema.path("city")?.options.enum !== undefined ||
    existingBusinessModel.schema.path("neighborhood")?.options.required === true ||
    !existingBusinessModel.schema.path("ownerId") ||
    !existingBusinessModel.schema.path("customCategory") ||
    !existingBusinessModel.schema.path("businessImageData") ||
    !existingBusinessModel.schema.path("businessImageContentType") ||
    !Array.isArray(existingCategoryEnum) ||
    !businessCategories.every((category) => existingCategoryEnum.includes(category)) ||
    !Array.isArray(existingAvatarEnum) ||
    !businessAvatars.every((avatar) => existingAvatarEnum.includes(avatar.id)));

if (process.env.NODE_ENV === "development" && hasOutdatedSchema) {
  delete models.Business;
}

export const BusinessModel =
  (models.Business as Model<BusinessRecord> | undefined) ??
  model<BusinessRecord>("Business", businessSchema);
