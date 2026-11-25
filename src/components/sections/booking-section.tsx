import Reveal from "@/components/ui/reveal";
import BookingForm from "@/components/ui/booking-form";
import ContactDetails from "@/components/ui/contact-details";
import { sanityFetch } from "@/sanity/lib/fetch";
import { SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { SiteSettings } from "@/sanity/lib/types";

export default async function BookingSection({
  division,
  eyebrow,
  headline,
  body,
  id = "book",
  item,
  vehicleOptions,
  messagePlaceholder,
  whatsapp,
  pageUrl,
}: {
  division: "safaris" | "rentals" | "general" | "activities";
  eyebrow: string;
  headline: [string, string];
  body: string;
  id?: string;
  item?: string;
  vehicleOptions?: string[];
  messagePlaceholder?: string;
  whatsapp?: string;
  pageUrl?: string;
}) {
  // Cached per request by sanityFetch, so this doesn't add a round trip on pages that already
  // loaded site settings.
  const settings = await sanityFetch<SiteSettings>({ query: SITE_SETTINGS_QUERY });
  const contact = { phone: settings.phone, email: settings.email, whatsapp: whatsapp ?? settings.whatsapp };

  return (
    <section id={id} data-enquiry-section className="bg-ink px-6 py-28 text-paper sm:px-10 sm:py-36">
      <div className="mx-auto grid max-w-[1440px] gap-16 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <Reveal className="mb-7 text-[11px] uppercase tracking-[0.28em] text-gold">{eyebrow}</Reveal>
          <Reveal>
            <h2
              className="m-0 font-display font-semibold uppercase leading-[1.1] tracking-tight"
              style={{ fontSize: "clamp(26px, 4vw, 48px)" }}
            >
              {headline[0]}
              <br />
              <span className="text-gold">{headline[1]}</span>
            </h2>
          </Reveal>
          <Reveal>
            <p className="mt-8 max-w-[460px] text-[17px] leading-relaxed text-paper/70">{body}</p>
          </Reveal>
          <Reveal>
            <div className="mt-10 max-w-[460px] border-t border-paper/15 pt-8">
              <p className="m-0 mb-4 text-sm text-paper/60">Prefer to talk to us directly?</p>
              <ContactDetails
                contact={contact}
                whatsappMessage={item ? `Hi ${settings.name}, I'd like to ask about the ${item}.` : `Hi ${settings.name}, I'd like to plan a trip.`}
                className="text-paper/85"
              />
            </div>
          </Reveal>
        </div>
        <Reveal>
          <BookingForm
            division={division}
            item={item}
            vehicleOptions={vehicleOptions}
            messagePlaceholder={messagePlaceholder}
            whatsapp={whatsapp}
            pageUrl={pageUrl}
            contact={contact}
          />
        </Reveal>
      </div>
    </section>
  );
}
