import { NextResponse } from "next/server";
import { createSession, hashPassword, resolveUserRole, verifyPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/User";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_LOGIN_INPUT" }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return NextResponse.json({ error: "INVALID_LOGIN_INPUT" }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 1 ||
    password.length > 128
  ) {
    return NextResponse.json({ error: "INVALID_LOGIN_INPUT" }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const user = await UserModel.findOne({ email }).select("+passwordHash").exec();
    if (!user) {
      await hashPassword(password);
      return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });
    }

    await createSession(user._id);
    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: resolveUserRole(user.role, user.email),
        accountType: user.accountType === "business" ? "business" : "personal",
        businessAvatarId: user.businessAvatarId,
        otherBusinessType: user.otherBusinessType,
      },
    });
  } catch (error) {
    console.error("Could not sign in to an Ndangira account.", error);
    return NextResponse.json({ error: "AUTH_UNAVAILABLE" }, { status: 503 });
  }
}
