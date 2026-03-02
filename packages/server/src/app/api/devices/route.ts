import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { devices } from "@agent-monitor/shared";

export async function GET() {
  const allDevices = db.select().from(devices).all();
  return NextResponse.json(allDevices);
}
