import { NextResponse } from "next/server";
import { createJob, runAnswer } from "@/core/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Answering now triggers the core SoT-maintainer (a Claude run), so it runs as a
// background job and the client polls it like onboard/detect.
export async function POST(req: Request) {
  const body = await req.json();
  if (!body?.questionId) return NextResponse.json({ error: "questionId required" }, { status: 400 });
  const jobId = createJob("answer");
  runAnswer(jobId, body);
  return NextResponse.json({ jobId });
}
