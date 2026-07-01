"use client";

import { useCallback, useEffect, useState } from "react";

type Any = any;

async function api(path: string, body?: Any) {
  const res = await fetch(path, body ? { method: "POST", body: JSON.stringify(body) } : undefined);
  return res.json();
}

const DISPO_COLOR: Record<string, string> = {
  "confirm-change": "green",
  "reject-change": "red",
  "needs-action": "amber",
  "not-relevant": "",
};

export default function Page() {
  const [data, setData] = useState<Any>(null);
  const [tab, setTab] = useState<"inbox" | "sot" | "timeline">("inbox");
  const [persona, setPersona] = useState<string>("");
  const [job, setJob] = useState<Any>(null);
  const [toast, setToast] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [openDoc, setOpenDoc] = useState<string>("");
  const [diff, setDiff] = useState<string>("");

  const refresh = useCallback(async () => {
    const s = await api("/api/state");
    setData(s);
    if (!persona && s.personas?.length) setPersona(s.personas[0].id);
    if (!openDoc && s.sot?.docs?.length) setOpenDoc(s.sot.docs[0].path);
  }, [persona, openDoc]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 2500);
    return () => clearInterval(t);
  }, [refresh]);

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 6000);
  };

  async function pollJob(jobId: string) {
    setBusy(true);
    for (;;) {
      const j = await api(`/api/job/${jobId}`);
      setJob(j);
      if (j.state === "done" || j.state === "failed") {
        setBusy(false);
        await refresh();
        flash(j.state === "done" ? `✓ ${j.kind}: ${j.phase}` : `✗ ${j.kind} failed: ${j.error}`);
        setTimeout(() => setJob(null), 4000);
        return;
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  async function run(kind: string) {
    setBusy(true);
    const res = await api("/api/run", { kind });
    if (res.jobId) pollJob(res.jobId);
    else {
      setBusy(false);
      await refresh();
    }
  }

  async function answer(q: Any, optionId: string, override: string) {
    const res = await api("/api/answer", {
      questionId: q.id,
      optionId: optionId || undefined,
      overrideText: override || undefined,
      answeringPersonaId: persona,
    });
    if (res.jobId) pollJob(res.jobId);
    else flash(`✗ ${res.error}`);
  }

  async function reassign(itemId: string, personaId: string) {
    await api("/api/reassign", { itemId, personaId });
    await refresh();
  }

  async function viewDiff(sha: string) {
    const res = await api(`/api/diff?sha=${sha}`);
    setDiff(res.diff || res.error || "");
  }

  if (!data) return <div className="wrap">loading…</div>;

  const doc = data.sot.docs.find((d: Any) => d.path === openDoc);

  return (
    <div className="wrap">
      <header className="bar">
        <h1>Chronicles · Self-Healing SoT <span className="muted">demo</span></h1>
        <label className="muted">acting as&nbsp;
          <select value={persona} onChange={(e) => setPersona(e.target.value)}>
            {data.personas.map((p: Any) => (
              <option key={p.id} value={p.id}>{p.name} ({p.rolePreset})</option>
            ))}
          </select>
        </label>
        <button disabled={busy || data.onboarded} onClick={() => run("onboard")}>
          {data.onboarded ? "✓ Onboarded" : "1 · Onboard (reverse-spec)"}
        </button>
        <button disabled={busy || !data.onboarded} onClick={() => run("detect")}>IntentDrift (PR #142)</button>
        <button disabled={busy || !data.onboarded} onClick={() => run("spec")}>SpecMaintenance (Jira)</button>
      </header>

      {job && (
        <div className="banner">
          <div className="row">
            <b>{job.kind}</b><span className="muted">{job.phase}</span>
            <span className="muted" style={{ marginLeft: "auto" }}>{job.state}</span>
          </div>
          <div className="bar-progress"><div style={{ width: `${job.progress}%` }} /></div>
          {job.log?.length > 0 && (
            <pre style={{ marginTop: 8, maxHeight: 120 }}>{job.log.join("\n")}</pre>
          )}
        </div>
      )}

      <div className="tabs">
        <button className={tab === "inbox" ? "active" : ""} onClick={() => setTab("inbox")}>
          Inbox {data.inbox.length > 0 && `(${data.inbox.length})`}
        </button>
        <button className={tab === "sot" ? "active" : ""} onClick={() => setTab("sot")}>Source of Truth</button>
        <button className={tab === "timeline" ? "active" : ""} onClick={() => setTab("timeline")}>
          Timeline {data.timeline.length > 0 && `(${data.timeline.length})`}
        </button>
      </div>

      {tab === "inbox" && (
        <Inbox items={data.inbox} resolved={data.resolved} personas={data.personas} busy={busy} onAnswer={answer} onReassign={reassign} />
      )}

      {tab === "sot" && (
        <div>
          {!data.onboarded && <p className="muted">Not onboarded yet — run step 1.</p>}
          <div className="docnav">
            {data.sot.docs.map((d: Any) => (
              <button key={d.path} className={d.path === openDoc ? "active" : ""} onClick={() => setOpenDoc(d.path)}>
                {d.path}
              </button>
            ))}
          </div>
          {doc && (
            <div className="card">
              <div className="muted mono" style={{ marginBottom: 8 }}>{doc.path}</div>
              <pre>{doc.markdown}</pre>
            </div>
          )}
          <div className="card">
            <h3>SoT git history</h3>
            {data.sot.log.length === 0 && <p className="muted">no commits yet</p>}
            {data.sot.log.map((c: Any) => (
              <div key={c.sha} className="row" style={{ padding: "5px 0", borderBottom: "1px solid var(--border)" }}>
                <a className="mono" onClick={() => viewDiff(c.sha)}>{c.sha}</a>
                <span>{c.message}</span>
                <span className="muted" style={{ marginLeft: "auto" }}>{c.author}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "timeline" && (
        <div>
          {data.timeline.length === 0 && <p className="muted">No decisions recorded yet.</p>}
          {data.timeline.map((e: Any) => (
            <div key={e.id} className="card">
              <div className="row">
                <b>{e.personaName}</b>
                {e.commitSha && <span className="tag green">healed · {e.commitSha}</span>}
                {e.actionItemId && <span className="tag amber">action item</span>}
                {!e.commitSha && !e.actionItemId && <span className="tag">decision</span>}
                {e.supersedesEntryId && <span className="tag">supersedes prior</span>}
                <span className="muted" style={{ marginLeft: "auto" }}>{e.decidedAt?.slice(0, 19).replace("T", " ")}</span>
              </div>
              <p style={{ margin: "8px 0 4px" }}>{e.summary}</p>
              <p className="muted" style={{ margin: 0 }}>{e.why}</p>
              {e.commitSha && <a className="mono" onClick={() => viewDiff(e.commitSha)}>view diff →</a>}
            </div>
          ))}
        </div>
      )}

      {diff && (
        <div className="toast" style={{ left: 18, right: 18, bottom: 18, maxWidth: "unset", borderColor: "var(--accent)" }}>
          <div className="row"><b>git diff</b><a style={{ marginLeft: "auto" }} onClick={() => setDiff("")}>close ✕</a></div>
          <pre style={{ maxHeight: 320 }}>{diff}</pre>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Inbox({ items, resolved, personas, busy, onAnswer, onReassign }: { items: Any[]; resolved: Any[]; personas: Any[]; busy: boolean; onAnswer: Any; onReassign: Any }) {
  if (items.length === 0)
    return (
      <div>
        <div className="card"><p className="muted" style={{ margin: 0 }}>Inbox zero — calm, not broken. Run a module to surface questions.</p></div>
        {resolved.length > 0 && <ResolvedList resolved={resolved} />}
      </div>
    );
  return (
    <div>
      {items.map((it) => <ItemCard key={it.id} it={it} personas={personas} busy={busy} onAnswer={onAnswer} onReassign={onReassign} />)}
      {resolved.length > 0 && <ResolvedList resolved={resolved} />}
    </div>
  );
}

function ItemCard({ it, personas, busy, onAnswer, onReassign }: { it: Any; personas: Any[]; busy: boolean; onAnswer: Any; onReassign: Any }) {
  const q = it.question;
  const [opt, setOpt] = useState<string>(q?.options?.[0]?.id ?? "");
  const [override, setOverride] = useState("");
  const sug = q?.suggestion;
  return (
    <div className="card">
      <div className="row">
        <span className={`tag ${it.tier}`}>{it.tier}</span>
        <span className="tag">{it.module}</span>
        <label className="muted" style={{ marginLeft: "auto" }}>routed to&nbsp;
          <select value={it.ownerPersonaId ?? ""} onChange={(e) => onReassign(it.id, e.target.value)}>
            {personas.map((p: Any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
      </div>
      <h3 style={{ marginTop: 10 }}>{q?.prompt ?? it.headline}</h3>
      {q?.detail && <p className="muted" style={{ marginTop: 0 }}>{q.detail}</p>}
      <div className="evidence mono muted" style={{ marginBottom: 12 }}>{q?.evidence}</div>

      {q && (
        <div>
          <div style={{ margin: "8px 0" }}>
            {q.options.map((o: Any) => (
              <label key={o.id} className="opt">
                <input type="radio" name={q.id} checked={opt === o.id} onChange={() => setOpt(o.id)} />
                <span>{o.label}
                  {o.disposition && <span className={`tag ${DISPO_COLOR[o.disposition] ?? ""}`} style={{ marginLeft: 6 }}>{o.disposition}</span>}
                </span>
              </label>
            ))}
          </div>

          {(sug?.targetHint || sug?.proposedMarkdown) && (
            <details style={{ marginBottom: 10 }}>
              <summary className="muted">module suggestion (a hint — the core maintainer decides)</summary>
              {sug.targetHint && <div className="muted mono" style={{ margin: "6px 0" }}>target hint: {sug.targetHint}</div>}
              {sug.proposedMarkdown && <pre style={{ marginTop: 6 }}>{sug.proposedMarkdown}</pre>}
            </details>
          )}

          <textarea
            placeholder="…or add a free-text note / answer for the maintainer to reason over"
            value={override}
            onChange={(e) => setOverride(e.target.value)}
            style={{ width: "100%", minHeight: 48 }}
          />
          <div style={{ marginTop: 10 }}>
            <button className="primary" disabled={busy} onClick={() => onAnswer(q, opt, override)}>
              {busy ? "…working" : "Answer"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ResolvedList({ resolved }: { resolved: Any[] }) {
  return (
    <div className="card">
      <h3 className="muted">Resolved / closed ({resolved.length})</h3>
      {resolved.map((it) => (
        <div key={it.id} className="row" style={{ padding: "5px 0", borderBottom: "1px solid var(--border)" }}>
          <span className={`tag`}>{it.state}</span>
          <span className="muted">{it.module}</span>
          <span>{it.headline}</span>
        </div>
      ))}
    </div>
  );
}
