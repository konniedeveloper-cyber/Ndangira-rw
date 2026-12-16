import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  BusinessModel,
  type BusinessImageMimeType,
} from "@/models/Business";

const imageMimeTypes: BusinessImageMimeType[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[\da-f]{24}$/i.test(id)) {
    return NextResponse.json({ error: "Business image not found." }, { status: 404 });
  }
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "Business image is unavailable." }, { status: 503 });
  }

  try {
    await connectToDatabase();
    const business = await BusinessModel.findById(id)
      .select("+businessImageData +businessImageContentType")
      .exec();
    const image = business?.businessImageData;
    const contentType = business?.businessImageContentType;

    if (
      !Buffer.isBuffer(image) ||
      !contentType ||
      !imageMimeTypes.includes(contentType)
    ) {
      return NextResponse.json({ error: "Business image not found." }, { status: 404 });
    }

    return new Response(new Uint8Array(image), {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "Content-Length": image.byteLength.toString(),
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Could not load a business image from MongoDB.", error);
    return NextResponse.json(
      { error: "Business image is unavailable." },
      { status: 503 },
    );
  }
}
