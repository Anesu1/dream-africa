/**
 * Local-SEO heading pass (2 Dec 2026): the /activities and /safaris H1s now state the service and
 * Victoria Falls and match the page titles, and the first sentence under each leads with the same
 * phrase and says who runs it. Everything in the new copy is already published elsewhere on the site
 * (activity list from the activities page, tour names from the tour pages). The safari hero's
 * "exclusive concessions" and "guides who were born on this river" go with the old sentence: like the
 * claims removed on 27 Oct they trace back to the design template and have not been confirmed.
 *
 *   NEXT_PUBLIC_SANITY_PROJECT_ID=7zk2mk45 NEXT_PUBLIC_SANITY_DATASET=production node --env-file=.env.local --experimental-strip-types scripts/content-seo-headings-2026-12-02.mts [--draft | --publish]
 *
 *   (no flag)  dry run, nothing written
 *   --draft    stage the changes as Studio drafts (live site unchanged)
 *   --publish  publish those drafts, refusing if the published document changed since it was read
 */
import { createClient } from "@sanity/client";

const mode = process.argv.includes("--publish") ? "publish" : process.argv.includes("--draft") ? "draft" : "dry";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2025-01-01",
  token: process.env.SANITY_TOKEN,
  useCdn: false,
});

type Doc = Record<string, unknown> & { _id: string; _rev: string };

// Revision each change was written against (read 2 Dec 2026).
const CHANGES: { id: string; rev: string; why: string; set: Record<string, string> }[] = [
  {
    id: "activitiesPageSettings",
    rev: "uazGyfGmMD8C5egC9JFCKs",
    why: "/activities H1 'Adventure Activities' -> matches the title 'Victoria Falls Adventure Activities…'",
    set: {
      heroTitle: "Victoria Falls Adventure Activities",
      heroDescription:
        "Victoria Falls adventure activities, booked through our team in Victoria Falls: bungee jumps, white-water rafting, jet boat runs, the Zambezi Spectacular helicopter flight and sunset cruises over the Zambezi, on their own or bundled into activity packages. Message us for current rates.",
    },
  },
  {
    id: "safariPageSettings",
    rev: "sZarkGCWKodXiPseaTpgY6",
    why: "/safaris H1 'Luxury Safaris' -> matches the title 'Luxury Victoria Falls Safaris & Zambezi Tours'",
    set: {
      heroTitle: "Luxury Victoria Falls Safaris & Zambezi Tours",
      heroDescription:
        "Luxury Victoria Falls safaris and Zambezi tours, planned and quoted by our team in Victoria Falls: the Hwange Big Five, a Chobe day trip into Botswana, the Falls rainforest walk, and canoe trips on the Upper Zambezi and through Mana Pools.",
    },
  },
];

const ids = CHANGES.map((c) => c.id);
const published = await client.fetch<Doc[]>(`*[_id in $ids]`, { ids });

if (mode === "publish") {
  if (!process.env.SANITY_TOKEN) throw new Error("SANITY_TOKEN is required to publish.");
  const draftIds = ids.map((id) => `drafts.${id}`);
  const drafts = await client.fetch<Doc[]>(`*[_id in $d]`, { d: draftIds });
  const tx = client.transaction();
  for (const c of CHANGES) {
    const pub = published.find((d) => d._id === c.id);
    const draft = drafts.find((d) => d._id === `drafts.${c.id}`);
    if (!pub || pub._rev !== c.rev) throw new Error(`${c.id} was edited after this draft was staged — re-read it.`);
    if (!draft) throw new Error(`No staged draft for ${c.id} — run with --draft first.`);
    for (const [k, v] of Object.entries(c.set)) {
      if (draft[k] !== v) throw new Error(`${c.id}.${k} in the draft is not the staged text — someone edited it in Studio.`);
    }
    const { _rev, _createdAt, _updatedAt, ...body } = draft;
    void _rev;
    void _createdAt;
    void _updatedAt;
    tx.createOrReplace({ ...body, _id: c.id } as Doc);
    tx.delete(`drafts.${c.id}`);
    console.log(`publish ${c.id}`);
  }
  const res = await tx.commit();
  console.log(`\nPublished ${CHANGES.length} documents (transaction ${res.transactionId}).`);
} else {
  const drafts: Doc[] = [];
  for (const c of CHANGES) {
    const doc = published.find((d) => d._id === c.id);
    if (!doc || doc._rev !== c.rev) throw new Error(`${c.id} changed since 2 Dec — re-read it before staging.`);
    const next = { ...doc, ...c.set };
    const added = (JSON.stringify(next).match(/(?:US)?\$\s?\d[\d,.]*|\d+% off/g) ?? []).filter(
      (p) => !JSON.stringify(doc).includes(p),
    );
    if (added.length) throw new Error(`${c.id} would add prices/discounts: ${added.join(", ")}`);
    for (const [k, v] of Object.entries(c.set)) console.log(`${c.id}.${k}\n  - ${doc[k]}\n  + ${v}`);
    drafts.push({ ...next, _id: `drafts.${c.id}` });
  }
  if (mode === "dry") {
    console.log("\nDry run — nothing written. Re-run with --draft to stage, then --publish.");
  } else {
    if (!process.env.SANITY_TOKEN) throw new Error("SANITY_TOKEN is required to stage drafts.");
    const existing = await client.fetch<string[]>(`*[_id in $d]._id`, { d: drafts.map((d) => d._id) });
    if (existing.length) throw new Error(`Drafts already exist, not overwriting: ${existing.join(", ")}`);
    const tx = client.transaction();
    for (const { _rev, ...draft } of drafts) {
      void _rev;
      tx.create(draft as Doc);
    }
    const res = await tx.commit();
    console.log(`\nStaged ${drafts.length} drafts (transaction ${res.transactionId}).`);
  }
}
