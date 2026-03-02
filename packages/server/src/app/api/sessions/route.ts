import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessions } from "@agent-monitor/shared";

export async function GET() {
  const allSessions = db.select().from(sessions).all();
  return NextResponse.json(allSessions);
}
