import { NextResponse } from "next/server";
import { diffForSha } from "@/core/sot-git";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sha = new URL(req.url).searchParams.get("sha");
  if (!sha) return NextResponse.json({ error: "sha required" }, { status: 400 });
  try {
    return NextResponse.json({ diff: await diffForSha(sha) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}
