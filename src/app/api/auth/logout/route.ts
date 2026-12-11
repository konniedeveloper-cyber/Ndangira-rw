import { NextResponse } from "next/server";
import { deleteCurrentSession } from "@/lib/auth";

export async function POST() {
  try {
    await deleteCurrentSession();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not end the Ndangira session.", error);
    return NextResponse.json({ error: "AUTH_UNAVAILABLE" }, { status: 503 });
  }
}
