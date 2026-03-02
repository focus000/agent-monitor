import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notificationChannels } from "@agent-monitor/shared";
import { eq } from "drizzle-orm";

export async function GET() {
  const channels = db.select().from(notificationChannels).all();
  return NextResponse.json(channels);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { type, config, enabled = true } = body;

  if (!type || !config) {
    return NextResponse.json(
      { error: "type and config are required" },
      { status: 400 },
    );
  }

  const result = db
    .insert(notificationChannels)
    .values({
      type,
      config: typeof config === "string" ? config : JSON.stringify(config),
      enabled,
    })
    .returning()
    .get();

  return NextResponse.json(result, { status: 201 });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  db.delete(notificationChannels)
    .where(eq(notificationChannels.id, parseInt(id, 10)))
    .run();

  return NextResponse.json({ ok: true });
}
