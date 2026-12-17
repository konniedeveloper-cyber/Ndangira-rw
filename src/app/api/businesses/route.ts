import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import {
  isBusinessAvatarId,
  businessCategories,
  type BusinessAvatarId,
  type BusinessCategory,
  type City,
} from "@/lib/businesses";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { BusinessModel, type BusinessImageMimeType } from "@/models/Business";

const maximumRequestBytes = 8 * 1024 * 1024;
const maximumBusinessImageBytes = 3 * 1024 * 1024;
const maximumCertificateBytes = 4 * 1024 * 1024;

class RequestTooLargeError extends Error {}

type CertificateMimeType = BusinessImageMimeType | "application/pdf";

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

function detectCertificateMimeType(bytes: Buffer): CertificateMimeType | null {
  if (bytes.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  return detectImageMimeType(bytes);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isBusinessCategory(value: unknown): value is BusinessCategory {
  return businessCategories.some((category) => category === value);
}

function isCity(value: unknown): value is City {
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

function serializeBusiness(business: {
  _id: unknown;
  ownerId?: unknown;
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
  location: { coordinates: number[] };
}, viewerId?: string) {
  return {
    id: String(business._id),
    isOwner: Boolean(viewerId && business.ownerId && String(business.ownerId) === viewerId),
    name: business.name,
    category: business.category,
    ...(business.category === "Other" && business.customCategory
      ? { customCategory: business.customCategory }
      : {}),
    city: business.city,
    businessAvatarId: isBusinessAvatarId(business.businessAvatarId)
      ? business.businessAvatarId
      : "ecommerce",
    neighborhood: business.neighborhood ?? "",
    description: business.description,
    image:
      business.image === "owner-upload"
        ? `/api/businesses/${String(business._id)}/image`
        : business.image,
    rating: business.rating,
    reviewCount: business.reviewCount,
    hours: business.hours,
    price: business.price,
    phone: business.phone,
    longitude: business.location.coordinates[0],
    latitude: business.location.coordinates[1],
  };
}

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({
      businesses: [],
      source: "empty",
    });
  }

  try {
    await connectToDatabase();
    const currentUser = await getCurrentUser();
    const records = await BusinessModel.find({ status: "active" })
      .sort({ rating: -1, name: 1 })
      .lean()
      .exec();

    if (records.length === 0) {
      return NextResponse.json({
        businesses: [],
        source: "empty",
      });
    }

    return NextResponse.json({
      businesses: records.map((business) => serializeBusiness(business, currentUser?.id)),
      source: "mongodb",
    });
  } catch (error) {
    console.error("Could not load businesses from MongoDB.", error);
    return NextResponse.json(
      { error: "Business listings could not be loaded. Check the MongoDB connection." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json(
      { error: "Add MONGODB_URI to .env.local to publish a business listing." },
      { status: 503 },
    );
  }

  let currentUser: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    currentUser = await getCurrentUser();
  } catch (error) {
    console.error("Could not verify the account for a business listing.", error);
    return NextResponse.json({ error: "AUTH_UNAVAILABLE" }, { status: 503 });
  }
  if (!currentUser) {
    return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  }

  let payload: unknown;
  let businessImage:
    | { data: Buffer; contentType: BusinessImageMimeType }
    | undefined;
  let rdbCertificate:
    | { data: Buffer; contentType: CertificateMimeType }
    | undefined;
  const isMultipartRequest = (request.headers.get("content-type") ?? "")
    .toLowerCase()
    .startsWith("multipart/form-data");
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (isMultipartRequest) {
      const body = await readBoundedBody(request);
      const bufferedRequest = new Request(request.url, {
        method: "POST",
        headers: { "content-type": contentType },
        body,
      });
      const formData = await bufferedRequest.formData();
      const photo = formData.get("businessImage");
      if (!photo || typeof photo === "string" || photo.size === 0) {
        return NextResponse.json({ error: "BUSINESS_IMAGE_REQUIRED" }, { status: 400 });
      }
      if (photo.size > maximumBusinessImageBytes) {
        return NextResponse.json({ error: "BUSINESS_IMAGE_TOO_LARGE" }, { status: 413 });
      }

      const imageData = Buffer.from(await photo.arrayBuffer());
      const detectedImageType = detectImageMimeType(imageData);
      if (!detectedImageType || (photo.type && photo.type !== detectedImageType)) {
        return NextResponse.json({ error: "INVALID_BUSINESS_IMAGE" }, { status: 400 });
      }
      businessImage = { data: imageData, contentType: detectedImageType };

      const certificate = formData.get("rdbCertificate");
      if (certificate && typeof certificate !== "string" && certificate.size > 0) {
        if (certificate.size > maximumCertificateBytes) {
          return NextResponse.json({ error: "RDB_CERTIFICATE_TOO_LARGE" }, { status: 413 });
        }

        const data = Buffer.from(await certificate.arrayBuffer());
        const detectedType = detectCertificateMimeType(data);
        if (!detectedType || (certificate.type && certificate.type !== detectedType)) {
          return NextResponse.json({ error: "INVALID_RDB_CERTIFICATE" }, { status: 400 });
        }
        rdbCertificate = { data, contentType: detectedType };
      }

      payload = {
        name: formData.get("name"),
        category: formData.get("category"),
        customCategory: formData.get("customCategory"),
        city: formData.get("city"),
        description: formData.get("description"),
        phone: formData.get("phone"),
        hours: formData.get("hours"),
        price: formData.get("price"),
        businessAvatarId: formData.get("businessAvatarId"),
        location: {
          coordinates: [
            Number(formData.get("longitude")),
            Number(formData.get("latitude")),
          ],
        },
      };
    } else {
      payload = await request.json();
    }
  } catch (error) {
    if (error instanceof RequestTooLargeError) {
      return NextResponse.json({ error: "BUSINESS_UPLOAD_TOO_LARGE" }, { status: 413 });
    }
    return NextResponse.json(
      {
        error: isMultipartRequest
          ? "INVALID_BUSINESS_FORM"
          : "Request body must be valid JSON.",
      },
      { status: 400 },
    );
  }

  if (!isRecord(payload) || !isRecord(payload.location)) {
    return NextResponse.json({ error: "INVALID_BUSINESS_FORM" }, { status: 400 });
  }
  if (!businessImage) {
    return NextResponse.json({ error: "BUSINESS_IMAGE_REQUIRED" }, { status: 400 });
  }

  const name = boundedText(payload.name, 100);
  const description = boundedText(payload.description, 300);
  const phone = boundedText(payload.phone, 30);
  const hours = boundedText(payload.hours, 80);
  const price = boundedText(payload.price, 50);
  const category = payload.category;
  const customCategory = boundedText(payload.customCategory, 60);
  const city = payload.city;
  const businessAvatarId = isBusinessAvatarId(payload.businessAvatarId)
    ? payload.businessAvatarId
    : "ecommerce";
  const coordinates = payload.location.coordinates;

  if (
    !name ||
    !description ||
    !phone ||
    !hours ||
    !price ||
    !isBusinessCategory(category) ||
    (category === "Other" && !customCategory) ||
    !isCity(city) ||
    !isRwandaCoordinates(coordinates)
  ) {
    return NextResponse.json(
      { error: "Enter all required details and a valid location in Rwanda." },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();
    const business = await BusinessModel.create({
      ownerId: currentUser.id,
      name,
      category,
      ...(category === "Other" && customCategory ? { customCategory } : {}),
      city,
      businessAvatarId,
      description,
      phone,
      hours,
      price,
      rating: 0,
      reviewCount: 0,
      image: "owner-upload",
      businessImageData: businessImage.data,
      businessImageContentType: businessImage.contentType,
      status: "active",
      location: { type: "Point", coordinates },
      ...(rdbCertificate
        ? {
            rdbCertificateData: rdbCertificate.data,
            rdbCertificateContentType: rdbCertificate.contentType,
          }
        : {}),
    });

    return NextResponse.json(
      { business: serializeBusiness(business.toObject(), currentUser.id) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "ValidationError") {
      console.error("Could not save business because the active schema rejected the listing.", error);
      return NextResponse.json({ error: "BUSINESS_SCHEMA_OUT_OF_DATE" }, { status: 409 });
    }
    console.error("Could not save business to MongoDB.", error);
    return NextResponse.json(
      { error: "Business listing could not be saved. Check the MongoDB connection." },
      { status: 503 },
    );
  }
}
