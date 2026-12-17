import { model, models, Schema, type Model } from "mongoose";
import { businessAvatars, type BusinessAvatarId } from "@/lib/businesses";

export type UserRecord = {
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin";
  accountType: "personal" | "business";
  businessAvatarId?: BusinessAvatarId;
  otherBusinessType?: string;
};

const userSchema = new Schema<UserRecord>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user", required: true },
    accountType: {
      type: String,
      enum: ["personal", "business"],
      default: "personal",
      required: true,
    },
    businessAvatarId: {
      type: String,
      enum: businessAvatars.map((avatar) => avatar.id),
    },
    otherBusinessType: { type: String, trim: true, maxlength: 80 },
  },
  { timestamps: true },
);

const existingUserModel = models.User as Model<UserRecord> | undefined;
const existingAvatarEnum = existingUserModel?.schema.path("businessAvatarId")?.options.enum;
const hasOutdatedUserSchema =
  existingUserModel &&
  (!existingUserModel.schema.path("accountType") ||
    !existingUserModel.schema.path("role") ||
    !existingUserModel.schema.path("otherBusinessType") ||
    !Array.isArray(existingAvatarEnum) ||
    !businessAvatars.every((avatar) => existingAvatarEnum.includes(avatar.id)));

if (process.env.NODE_ENV === "development" && hasOutdatedUserSchema) {
  delete models.User;
}

export const UserModel =
  (models.User as Model<UserRecord> | undefined) ??
  model<UserRecord>("User", userSchema);
