import { NextResponse } from "next/server";
import {
  categoryImages,
  businessCategories,
  sampleBusinesses,
  type BusinessCategory,
  type City,
} from "@/lib/businesses";
import { connectToDatabase } from "@/lib/mongodb";
import { BusinessModel } from "@/models/Business";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isBusinessCategory(value: unknown): value is BusinessCategory {
  return businessCategories.some((category) => category === value);
}

function isCity(value: unknown): value is City {
  return value === "Kigali" || value === "Musanze" || value === "Huye";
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
  location: { coordinates: number[] };
}) {
  return {
    id: String(business._id),
    name: business.name,
    category: business.category,
    city: business.city,
    neighborhood: business.neighborhood,
    description: business.description,
    image: business.image,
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
      businesses: sampleBusinesses,
      source: "demo",
    });
  }

  try {
    await connectToDatabase();
    const records = await BusinessModel.find({ status: "active" })
      .sort({ rating: -1, name: 1 })
      .lean()
      .exec();

    if (records.length === 0) {
      return NextResponse.json({
        businesses: sampleBusinesses,
        source: "demo",
      });
    }

    return NextResponse.json({
      businesses: records.map(serializeBusiness),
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

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isRecord(payload) || !isRecord(payload.location)) {
    return NextResponse.json({ error: "Business details are missing or invalid." }, { status: 400 });
  }

  const name = boundedText(payload.name, 100);
  const neighborhood = boundedText(payload.neighborhood, 80);
  const description = boundedText(payload.description, 300);
  const phone = boundedText(payload.phone, 30);
  const hours = boundedText(payload.hours, 80);
  const price = boundedText(payload.price, 50);
  const category = payload.category;
  const city = payload.city;
  const coordinates = payload.location.coordinates;

  if (
    !name ||
    !neighborhood ||
    !description ||
    !phone ||
    !hours ||
    !price ||
    !isBusinessCategory(category) ||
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
      name,
      category,
      city,
      neighborhood,
      description,
      phone,
      hours,
      price,
      rating: 0,
      reviewCount: 0,
      image: categoryImages[category],
      status: "active",
      location: { type: "Point", coordinates },
    });

    return NextResponse.json(
      { business: serializeBusiness(business.toObject()) },
      { status: 201 },
    );
  } catch (error) {
    console.error("Could not save business to MongoDB.", error);
    return NextResponse.json(
      { error: "Business listing could not be saved. Check the MongoDB connection." },
      { status: 503 },
    );
  }
}
