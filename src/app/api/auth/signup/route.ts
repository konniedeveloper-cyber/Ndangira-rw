import { NextResponse } from "next/server";
import { isBusinessAvatarId } from "@/lib/businesses";
import { createSession, hashPassword, resolveUserRole } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/User";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_SIGNUP" }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return NextResponse.json({ error: "INVALID_SIGNUP" }, { status: 400 });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  const accountType = payload.accountType ?? "personal";
  const businessAvatarId = payload.businessAvatarId;
  const otherBusinessType =
    typeof payload.otherBusinessType === "string" ? payload.otherBusinessType.trim() : "";
  const requiresBusinessDescription =
    accountType === "business" &&
    isBusinessAvatarId(businessAvatarId) &&
    businessAvatarId === "other";

  if (
    (accountType !== "personal" && accountType !== "business") ||
    name.length < 2 ||
    name.length > 80 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 10 ||
    password.length > 128 ||
    (accountType === "business" && !isBusinessAvatarId(businessAvatarId)) ||
    (requiresBusinessDescription &&
      (otherBusinessType.length < 2 || otherBusinessType.length > 80))
  ) {
    return NextResponse.json({ error: "INVALID_SIGNUP" }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const existingUser = await UserModel.exists({ email });
    if (existingUser) {
      return NextResponse.json({ error: "EMAIL_IN_USE" }, { status: 409 });
    }

    const user = await UserModel.create({
      name,
      email,
      passwordHash: await hashPassword(password),
      accountType,
      ...(accountType === "business" && isBusinessAvatarId(businessAvatarId)
        ? { businessAvatarId }
        : {}),
      ...(requiresBusinessDescription ? { otherBusinessType } : {}),
    });
    await createSession(user._id);

    return NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: resolveUserRole(user.role, user.email),
          accountType: user.accountType,
          businessAvatarId: user.businessAvatarId,
          otherBusinessType: user.otherBusinessType,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json({ error: "EMAIL_IN_USE" }, { status: 409 });
    }

    console.error("Could not create an Ndangira account.", error);
    return NextResponse.json({ error: "AUTH_UNAVAILABLE" }, { status: 503 });
  }
}
