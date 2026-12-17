import { model, models, Schema, type Model, type Types } from "mongoose";
import { assetCategories, type AssetCategory } from "@/lib/assets";
import type { City } from "@/lib/businesses";
import type { BusinessImageMimeType } from "@/models/Business";

export type AssetRecord = {
  ownerId?: Types.ObjectId;
  title: string;
  category: AssetCategory;
  customCategory?: string;
  city: City;
  description: string;
  askingPrice: string;
  phone: string;
  publicPhoneConsent: boolean;
  image: string;
  assetImageData?: Buffer;
  assetImageContentType?: BusinessImageMimeType;
  status: "active";
  location: {
    type: "Point";
    coordinates: [number, number];
  };
};

const assetListingSchema = new Schema<AssetRecord>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User" },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, enum: assetCategories, required: true },
    customCategory: { type: String, trim: true, maxlength: 60 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    askingPrice: { type: String, required: true, trim: true, maxlength: 50 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    publicPhoneConsent: { type: Boolean, required: true, default: false },
    image: { type: String, required: true },
    assetImageData: { type: Buffer, select: false },
    assetImageContentType: {
      type: String,
      enum: ["image/jpeg", "image/png", "image/webp"],
      select: false,
    },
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

assetListingSchema.index({ location: "2dsphere" });

const existingAssetModel = models.AssetListing as Model<AssetRecord> | undefined;
const hasOutdatedSchema =
  existingAssetModel &&
  (!existingAssetModel.schema.path("ownerId") ||
    !existingAssetModel.schema.path("publicPhoneConsent") ||
    !existingAssetModel.schema.path("customCategory") ||
    !existingAssetModel.schema.path("assetImageData") ||
    !existingAssetModel.schema.path("assetImageContentType"));

if (process.env.NODE_ENV === "development" && hasOutdatedSchema) {
  delete models.AssetListing;
}

export const AssetListingModel =
  (models.AssetListing as Model<AssetRecord> | undefined) ??
  model<AssetRecord>("AssetListing", assetListingSchema);
