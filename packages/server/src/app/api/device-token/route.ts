import { NextResponse } from "next/server";
import { nanoid } from "nanoid";

export async function POST() {
  // Generate a registration token for a new device
  const token = nanoid(32);
  return NextResponse.json({ token });
}
