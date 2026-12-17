import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { Types } from "mongoose";
import { isBusinessAvatarId } from "@/lib/businesses";
import { connectToDatabase } from "@/lib/mongodb";
import { SessionModel } from "@/models/Session";
import { UserModel } from "@/models/User";

export type UserRole = "user" | "admin";

const sessionCookieName = "ndangira_session";
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const passwordKeyLength = 64;

export function resolveUserRole(role: unknown, email: string): UserRole {
  const configuredAdmins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((configuredEmail) => configuredEmail.trim().toLowerCase())
    .filter(Boolean);

  return role === "admin" || configuredAdmins.includes(email.toLowerCase())
    ? "admin"
    : "user";
}

function derivePasswordKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      passwordKeyLength,
      { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 },
      (error, key) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(key);
      },
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const key = await derivePasswordKey(password, salt);
  return `${salt}:${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [salt, encodedKey] = storedHash.split(":");
  if (!salt || !encodedKey) return false;

  const expectedKey = Buffer.from(encodedKey, "base64url");
  if (expectedKey.length !== passwordKeyLength) return false;

  const actualKey = await derivePasswordKey(password, salt);
  return timingSafeEqual(expectedKey, actualKey);
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: Types.ObjectId) {
  await connectToDatabase();

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);
  await SessionModel.create({
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token) return null;

  await connectToDatabase();
  const session = await SessionModel.findOne({
    tokenHash: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  })
    .select("userId")
    .lean()
    .exec();
  if (!session) return null;

  const user = await UserModel.findById(session.userId)
    .select("name email role accountType businessAvatarId otherBusinessType")
    .lean()
    .exec();
  if (!user) return null;

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: resolveUserRole(user.role, user.email),
    accountType: user.accountType === "business" ? "business" : "personal",
    businessAvatarId: isBusinessAvatarId(user.businessAvatarId)
      ? user.businessAvatarId
      : undefined,
    otherBusinessType:
      typeof user.otherBusinessType === "string" ? user.otherBusinessType : undefined,
  };
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (token) {
    await connectToDatabase();
    await SessionModel.deleteOne({ tokenHash: hashSessionToken(token) }).exec();
  }

  cookieStore.delete(sessionCookieName);
}
