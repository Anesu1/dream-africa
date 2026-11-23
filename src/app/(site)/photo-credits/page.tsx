import type { Metadata } from "next";
import MountReveal from "@/components/ui/mount-reveal";
import Reveal from "@/components/ui/reveal";
import { PHOTO_CREDITS } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo Credits",
  description: "Credits and licences for the Wikimedia Commons photographs used on the Africa Dream Adventures site.",
  alternates: { canonical: "/photo-credits" },
  robots: { index: false, follow: true },
};

export default function PhotoCreditsPage() {
  return (
    <article className="mx-auto max-w-[820px] px-6 py-28 sm:px-10 sm:py-40">
      <MountReveal className="mb-6 text-[11px] uppercase tracking-[0.28em] text-gold">Legal</MountReveal>
      <MountReveal>
        <h1
          className="m-0 mb-10 font-display font-semibold uppercase leading-[1.15] tracking-tight"
          style={{ fontSize: "clamp(26px, 4vw, 46px)" }}
        >
          Photo Credits
        </h1>
      </MountReveal>

      <Reveal>
        <div className="max-w-2xl text-lg leading-relaxed text-muted text-pretty">
          <p className="mb-10">
            Some of the landscape and wildlife photographs on this site come from Wikimedia Commons and are used
            under the licences listed below. They were taken by the photographers credited here, not by our team.
          </p>

          <ul className="m-0 list-none space-y-8 p-0">
            {PHOTO_CREDITS.map((c) => (
              <li key={c.src} className="border-t border-line pt-6">
                <div className="mb-2 font-subheading text-xl font-medium text-ink">{c.subject}</div>
                <div className="text-base">
                  Used on: {c.usedOn}
                  <br />
                  Photo:{" "}
                  <a href={c.source} target="_blank" rel="noopener noreferrer" className="text-gold underline">
                    {c.title}
                  </a>{" "}
                  by {c.author}
                  <br />
                  Licence:{" "}
                  {c.licenceUrl ? (
                    <a href={c.licenceUrl} target="_blank" rel="noopener noreferrer" className="text-gold underline">
                      {c.licence}
                    </a>
                  ) : (
                    c.licence
                  )}
                  {c.changes ? <> · {c.changes}</> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </article>
  );
}
