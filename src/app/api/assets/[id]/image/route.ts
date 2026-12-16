import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { AssetListingModel } from "@/models/AssetListing";
import type { BusinessImageMimeType } from "@/models/Business";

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
    return NextResponse.json({ error: "Asset image not found." }, { status: 404 });
  }
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "Asset image is unavailable." }, { status: 503 });
  }

  try {
    await connectToDatabase();
    const asset = await AssetListingModel.findById(id)
      .select("+assetImageData +assetImageContentType")
      .exec();
    const image = asset?.assetImageData;
    const contentType = asset?.assetImageContentType;
    if (
      !Buffer.isBuffer(image) ||
      !contentType ||
      !imageMimeTypes.includes(contentType)
    ) {
      return NextResponse.json({ error: "Asset image not found." }, { status: 404 });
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
    console.error("Could not load an asset image from MongoDB.", error);
    return NextResponse.json({ error: "Asset image is unavailable." }, { status: 503 });
  }
}
