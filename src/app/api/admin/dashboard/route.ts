import { connection, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { AssetListingModel } from "@/models/AssetListing";
import { BusinessModel } from "@/models/Business";
import { UserModel } from "@/models/User";

export const instant = false;

export async function GET() {
  await connection();
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "ADMIN_DASHBOARD_UNAVAILABLE" }, { status: 503 });
  }

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "ADMIN_REQUIRED" }, { status: 403 });
    }

    await connectToDatabase();
    const [usersCount, businessCount, assetCount, records] = await Promise.all([
      UserModel.countDocuments().exec(),
      BusinessModel.countDocuments({ status: "active" }).exec(),
      AssetListingModel.countDocuments({ status: "active" }).exec(),
      BusinessModel.find({ status: "active" })
        .select("name category city ownerId")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
        .exec(),
    ]);

    const ownerIds = records.flatMap((business) =>
      business.ownerId ? [business.ownerId] : [],
    );
    const owners = await UserModel.find({ _id: { $in: ownerIds } })
      .select("name email")
      .lean()
      .exec();
    const ownerById = new Map(
      owners.map((owner) => [String(owner._id), { name: owner.name, email: owner.email }]),
    );

    return NextResponse.json({
      stats: {
        users: usersCount,
        businesses: businessCount,
        assets: assetCount,
      },
      businesses: records.map((business) => ({
        id: String(business._id),
        name: business.name,
        category: business.category,
        city: business.city,
        owner: business.ownerId
          ? ownerById.get(String(business.ownerId)) ?? null
          : null,
      })),
    });
  } catch (error) {
    console.error("Could not load the admin dashboard.", error);
    return NextResponse.json(
      { error: "ADMIN_DASHBOARD_UNAVAILABLE" },
      { status: 503 },
    );
  }
}
