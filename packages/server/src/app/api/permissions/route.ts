import { NextResponse } from "next/server";
import {
  getPendingPermissions,
  getRecentPermissions,
} from "@/lib/permission-manager";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  if (status === "pending") {
    return NextResponse.json(getPendingPermissions());
  }

  return NextResponse.json(getRecentPermissions());
}
