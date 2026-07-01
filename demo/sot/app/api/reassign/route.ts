import { NextResponse } from "next/server";
import { mutate } from "@/core/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Manual owner reassignment (ADR-0009): a human can re-route a question.
export async function POST(req: Request) {
  const { itemId, personaId } = await req.json();
  const ok = mutate((db) => {
    const item = db.items.find((i) => i.id === itemId);
    if (!item) return false;
    item.ownerPersonaId = personaId;
    if (personaId && !item.routedTo.includes(personaId)) item.routedTo.push(personaId);
    return true;
  });
  if (!ok) return NextResponse.json({ error: "item not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
