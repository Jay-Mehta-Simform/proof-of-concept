import { load } from "./store";
import { listDocs, readDoc, log } from "./sot-git";
import type { Item } from "./types";

/** Assemble everything the UI needs in one shot. */
export async function getState() {
  const db = load();
  const personaName = (pid?: string) => db.personas.find((p) => p.id === pid)?.name ?? "—";

  const hydrateItem = (item: Item) => {
    const question = db.questions.find((q) => q.id === item.questionId);
    return {
      id: item.id,
      module: item.module,
      tier: item.tier,
      state: item.state,
      headline: item.headline,
      owner: personaName(item.ownerPersonaId),
      ownerPersonaId: item.ownerPersonaId,
      createdAt: item.createdAt,
      question,
    };
  };

  const sotDocs = listDocs().map((d) => ({
    path: d.path,
    title: d.title,
    markdown: readDoc(d.path) ?? "",
  }));

  return {
    onboarded: db.onboarded,
    personas: db.personas,
    inbox: db.items.filter((i) => i.state === "open").map(hydrateItem),
    resolved: db.items.filter((i) => i.state !== "open").map(hydrateItem),
    timeline: [...db.timeline]
      .reverse()
      .map((e) => ({ ...e, personaName: personaName(e.personaId) })),
    actionItems: db.actionItems,
    sot: { docs: sotDocs, log: await log() },
    jobs: db.jobs.slice(-6).reverse(),
  };
}
