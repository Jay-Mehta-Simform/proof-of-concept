import { NextResponse } from "next/server";
import { createJob, runOnboard, runDetect, runSpec } from "@/core/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { kind, diffFile } = await req.json();

  if (kind === "onboard") {
    const jobId = createJob("onboard");
    runOnboard(jobId);
    return NextResponse.json({ jobId });
  }

  if (kind === "detect") {
    const jobId = createJob("detect");
    runDetect(jobId, diffFile || "pr-token-ttl.diff");
    return NextResponse.json({ jobId });
  }

  if (kind === "spec") {
    // SpecMaintenance — a real Claude run over the Jira-export fixture.
    const jobId = createJob("spec");
    runSpec(jobId);
    return NextResponse.json({ jobId });
  }

  return NextResponse.json({ error: "unknown kind" }, { status: 400 });
}
