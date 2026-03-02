import { NextResponse } from "next/server";
import { resolvePermissionRequest } from "@/lib/permission-manager";
import { sendPermissionResponseToDaemon, broadcastToDashboard } from "@/lib/ws-server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await req.json();
  const { decision } = body;

  if (decision !== "approved" && decision !== "denied") {
    return NextResponse.json(
      { error: "decision must be 'approved' or 'denied'" },
      { status: 400 },
    );
  }

  const updated = resolvePermissionRequest(id, decision);
  if (!updated) {
    return NextResponse.json(
      { error: "Permission request not found or already resolved" },
      { status: 404 },
    );
  }

  // Forward to daemon
  const daemonDecision = decision === "approved" ? "approve" : "deny";
  sendPermissionResponseToDaemon(updated.deviceId, id, daemonDecision);

  // Notify dashboards
  broadcastToDashboard({
    type: "dashboard:permission:updated",
    payload: updated,
  });

  return NextResponse.json(updated);
}
