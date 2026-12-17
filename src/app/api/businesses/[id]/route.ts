import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { BusinessModel } from "@/models/Business";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[\da-f]{24}$/i.test(id)) {
    return NextResponse.json({ error: "BUSINESS_NOT_FOUND" }, { status: 404 });
  }
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "BUSINESS_DATABASE_UNAVAILABLE" }, { status: 503 });
  }

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
    }

    await connectToDatabase();
    const business = await BusinessModel.findOneAndDelete({
      _id: id,
      status: "active",
      ...(user.role === "admin" ? {} : { ownerId: user.id }),
    })
      .select("_id")
      .exec();

    if (!business) {
      return NextResponse.json({ error: "BUSINESS_NOT_FOUND" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Could not delete the business listing.", error);
    return NextResponse.json(
      { error: "BUSINESS_DELETE_UNAVAILABLE" },
      { status: 503 },
    );
  }
}
