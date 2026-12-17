import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import { assetCategories, type AssetCategory, type AssetListing } from "@/lib/assets";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { AssetListingModel } from "@/models/AssetListing";
import type { BusinessImageMimeType } from "@/models/Business";

const maximumRequestBytes = 4 * 1024 * 1024;
const maximumAssetImageBytes = 3 * 1024 * 1024;

class RequestTooLargeError extends Error {}

function isAssetCategory(value: unknown): value is AssetCategory {
  return assetCategories.some((category) => category === value);
}

function isCity(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 80;
}

function isRwandaCoordinates(value: unknown): value is [number, number] {
  if (!Array.isArray(value) || value.length !== 2) return false;
  const [longitude, latitude] = value;
  return (
    typeof longitude === "number" &&
    typeof latitude === "number" &&
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= 28.8 &&
    longitude <= 30.9 &&
    latitude >= -2.9 &&
    latitude <= -1
  );
}

function boundedText(value: unknown, maximum: number) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim().slice(0, maximum)
    : null;
}

function detectImageMimeType(bytes: Buffer): BusinessImageMimeType | null {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return "image/png";
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

async function readBoundedBody(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maximumRequestBytes) {
    throw new RequestTooLargeError();
  }

  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maximumRequestBytes) {
        await reader.cancel();
        throw new RequestTooLargeError();
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, totalBytes);
}

function serializeAsset(asset: {
  _id: unknown;
  title: string;
  category: AssetCategory;
  customCategory?: string;
  city: string;
  description: string;
  askingPrice: string;
  phone: string;
  location: { coordinates: number[] };
}): AssetListing {
  const id = String(asset._id);
  return {
    id,
    title: asset.title,
    category: asset.category,
    ...(asset.category === "Other" && asset.customCategory
      ? { customCategory: asset.customCategory }
      : {}),
    city: asset.city,
    description: asset.description,
    askingPrice: asset.askingPrice,
    phone: asset.phone,
    image: `/api/assets/${id}/image`,
    longitude: asset.location.coordinates[0],
    latitude: asset.location.coordinates[1],
  };
}

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ assets: [], source: "empty" });
  }

  try {
    await connectToDatabase();
    const records = await AssetListingModel.find({ status: "active" })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    return NextResponse.json({
      assets: records.map(serializeAsset),
      source: records.length > 0 ? "mongodb" : "empty",
    });
  } catch (error) {
    console.error("Could not load asset listings from MongoDB.", error);
    return NextResponse.json(
      { error: "Asset listings could not be loaded. Check the MongoDB connection." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json(
      { error: "ASSET_DATABASE_NOT_CONFIGURED" },
      { status: 503 },
    );
  }

  let currentUser: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    currentUser = await getCurrentUser();
  } catch (error) {
    console.error("Could not verify the account for an asset listing.", error);
    return NextResponse.json({ error: "AUTH_UNAVAILABLE" }, { status: 503 });
  }
  if (!currentUser) {
    return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  }

  let payload: FormData;
  let assetImage: { data: Buffer; contentType: BusinessImageMimeType };
  try {
    if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("multipart/form-data")) {
      return NextResponse.json({ error: "INVALID_ASSET_FORM" }, { status: 400 });
    }
    const body = await readBoundedBody(request);
    const bufferedRequest = new Request(request.url, {
      method: "POST",
      headers: { "content-type": request.headers.get("content-type") ?? "" },
      body,
    });
    payload = await bufferedRequest.formData();
    const photo = payload.get("assetImage");
    if (!photo || typeof photo === "string" || photo.size === 0) {
      return NextResponse.json({ error: "ASSET_IMAGE_REQUIRED" }, { status: 400 });
    }
    if (photo.size > maximumAssetImageBytes) {
      return NextResponse.json({ error: "ASSET_IMAGE_TOO_LARGE" }, { status: 413 });
    }

    const imageData = Buffer.from(await photo.arrayBuffer());
    const detectedImageType = detectImageMimeType(imageData);
    if (!detectedImageType || (photo.type && photo.type !== detectedImageType)) {
      return NextResponse.json({ error: "INVALID_ASSET_IMAGE" }, { status: 400 });
    }
    assetImage = { data: imageData, contentType: detectedImageType };
  } catch (error) {
    if (error instanceof RequestTooLargeError) {
      return NextResponse.json({ error: "ASSET_UPLOAD_TOO_LARGE" }, { status: 413 });
    }
    return NextResponse.json({ error: "INVALID_ASSET_FORM" }, { status: 400 });
  }

  if (payload.get("displayPhonePublicly") !== "on") {
    return NextResponse.json({ error: "PUBLIC_PHONE_CONSENT_REQUIRED" }, { status: 400 });
  }

  const title = boundedText(payload.get("title"), 100);
  const category = payload.get("category");
  const customCategory = boundedText(payload.get("customCategory"), 60);
  const city = payload.get("city");
  const description = boundedText(payload.get("description"), 500);
  const askingPrice = boundedText(payload.get("askingPrice"), 50);
  const phone = boundedText(payload.get("phone"), 30);
  const coordinates = [
    Number(payload.get("longitude")),
    Number(payload.get("latitude")),
  ];

  if (
    !title ||
    !isAssetCategory(category) ||
    (category === "Other" && !customCategory) ||
    !isCity(city) ||
    !description ||
    !askingPrice ||
    !phone ||
    !isRwandaCoordinates(coordinates)
  ) {
    return NextResponse.json(
      { error: "INVALID_ASSET_DETAILS" },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();
    const asset = await AssetListingModel.create({
      ownerId: currentUser.id,
      title,
      category,
      ...(category === "Other" && customCategory ? { customCategory } : {}),
      city,
      description,
      askingPrice,
      phone,
      publicPhoneConsent: true,
      image: "owner-upload",
      assetImageData: assetImage.data,
      assetImageContentType: assetImage.contentType,
      status: "active",
      location: { type: "Point", coordinates },
    });
    return NextResponse.json({ asset: serializeAsset(asset.toObject()) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ValidationError") {
      console.error("Could not save asset because the active schema rejected the listing.", error);
      return NextResponse.json({ error: "ASSET_SCHEMA_OUT_OF_DATE" }, { status: 409 });
    }
    console.error("Could not save asset listing to MongoDB.", error);
    return NextResponse.json(
      { error: "Asset listing could not be saved. Check the MongoDB connection." },
      { status: 503 },
    );
  }
}
