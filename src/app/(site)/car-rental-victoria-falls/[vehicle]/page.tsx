import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookingSection from "@/components/sections/booking-section";
import MountReveal from "@/components/ui/mount-reveal";
import { BreadcrumbJsonLd, FaqJsonLd, VehicleJsonLd } from "@/components/seo/json-ld";
import { rentalQuoteMessage, whatsappLink } from "@/lib/whatsapp";
import { client } from "@/sanity/lib/client";
import { sanityFetch } from "@/sanity/lib/fetch";
import { VEHICLE_BY_SLUG_QUERY, VEHICLE_SLUGS_QUERY, VEHICLES_QUERY, SITE_SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { SiteSettings, Vehicle } from "@/sanity/lib/types";

export async function generateStaticParams() {
  // Build-time only — runs outside any request scope, so it can't use sanityFetch
  // (which reads draftMode() via next/headers). Always fetches the published dataset.
  const slugs = await client.fetch<{ slug: string }[]>(VEHICLE_SLUGS_QUERY);
  return slugs.map(({ slug }) => ({ vehicle: slug }));
}

// A short (~150 character) description built from the vehicle's spec fields, so search results
// show seats, drive and mileage instead of a cut-off paragraph. The long CMS description still
// appears on the page itself. Airport or lodge delivery is stated in the car rental FAQs.
function vehicleMetaDescription(vehicle: Vehicle): string {
  const spec = (label: string) => vehicle.specs?.find((s) => s.label === label)?.value?.trim();
  const seats = spec("Seats");
  const drive = spec("Drive")?.replace(/\bAuto\b/, "automatic").replace(/\bManual Diesel\b/, "manual diesel");
  const unlimited = spec("Kms")?.toLowerCase() === "unlimited";
  const facts = [seats ? `${seats} seats` : null, drive, unlimited ? "unlimited kilometres" : null].filter(Boolean);
  if (facts.length === 0) {
    return `Rent the ${vehicle.name} in Victoria Falls from Eden Car Rental, delivered to the airport or your lodge. Send your dates for a quote.`;
  }
  return `Rent the ${vehicle.name} in Victoria Falls from Eden Car Rental: ${facts.join(", ")}, delivered to the airport or your lodge.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ vehicle: string }>;
}): Promise<Metadata> {
  const { vehicle: slug } = await params;
  const vehicle = await sanityFetch<Vehicle | null>({ query: VEHICLE_BY_SLUG_QUERY, params: { slug } });
  if (!vehicle) return {};
  const title = `${vehicle.name} Rental in Victoria Falls`;
  const description = vehicleMetaDescription(vehicle);
  return {
    title,
    description,
    alternates: { canonical: `/car-rental-victoria-falls/${vehicle.slug}` },
    openGraph: {
      title,
      description,
      images: [{ url: vehicle.image, width: 1200, height: 620, alt: vehicle.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [vehicle.image],
    },
  };
}

export default async function VehiclePage({ params }: { params: Promise<{ vehicle: string }> }) {
  const { vehicle: slug } = await params;
  const [vehicle, allVehicles, siteSettings] = await Promise.all([
    sanityFetch<Vehicle | null>({ query: VEHICLE_BY_SLUG_QUERY, params: { slug } }),
    sanityFetch<Vehicle[]>({ query: VEHICLES_QUERY }),
    sanityFetch<SiteSettings>({ query: SITE_SETTINGS_QUERY }),
  ]);
  if (!vehicle) notFound();

  const related = allVehicles.filter((v) => v.slug !== vehicle.slug).slice(0, 3);

  // Facts for the "Hiring the … in Victoria Falls" section, all taken from the vehicle's own specs and FAQs.
  const rentalsBrand = siteSettings.brandRentals?.name ?? siteSettings.name;
  const spec = (label: string) => vehicle.specs.find((s) => s.label === label)?.value;
  const seats = spec("Seats");
  const driveSpec = spec("Drive") ?? "";
  const unlimited = /unlimited/i.test(spec("Kms") ?? "");
  const gearbox = /auto/i.test(driveSpec) ? "an automatic gearbox" : /manual/i.test(driveSpec) ? "a manual gearbox" : "";
  const driveText = [
    /4×4|4x4/i.test(driveSpec) ? "four-wheel drive" : /awd/i.test(driveSpec) ? "all-wheel drive" : "",
    gearbox,
    /diesel/i.test(driveSpec) ? "a diesel engine" : "",
  ].filter(Boolean);
  const parkReady = /4×4|4x4/i.test(driveSpec);
  // The sedan and X-Trail pages say they are for town and tarred roads, not park tracks.
  const townOnly = !parkReady && (vehicle.category === "SUV" || /sedan/i.test(vehicle.slug)) && /auto/i.test(driveSpec);

  return (
    <>
      <article className="mx-auto max-w-[1000px] px-6 py-28 sm:px-10 sm:py-40">
        <VehicleJsonLd
          name={vehicle.name}
          description={vehicle.description ?? vehicle.subtitle}
          image={vehicle.image}
          seatingCapacity={vehicle.specs.find((s) => s.label === "Seats")?.value}
        />
        {vehicle.faqs && vehicle.faqs.length > 0 && <FaqJsonLd faqs={vehicle.faqs} />}
        <BreadcrumbJsonLd
          items={[
            { label: "Home", href: "/" },
            { label: "Car Rental", href: "/car-rental-victoria-falls" },
            { label: vehicle.name, href: `/car-rental-victoria-falls/${vehicle.slug}` },
          ]}
        />

        <MountReveal className="mb-6 flex items-center gap-3">
          <Link href="/car-rental-victoria-falls" className="text-[11px] uppercase tracking-[0.28em] text-gold hover:underline">
            Car Rental
          </Link>
          <span className="text-[11px] text-muted">/</span>
          <span className="text-[11px] uppercase tracking-[0.28em] text-muted">{vehicle.category}</span>
        </MountReveal>

        <MountReveal>
          <h1
            className="m-0 mb-3 font-display font-semibold uppercase leading-[1.1] tracking-tight"
            style={{ fontSize: "clamp(28px, 4.4vw, 50px)" }}
          >
            {vehicle.name} Rental in Victoria Falls
          </h1>
        </MountReveal>
        <MountReveal delay={0.05}>
          <p className="mb-10 text-lg text-muted">{vehicle.subtitle}</p>
        </MountReveal>

        <MountReveal delay={0.1} className="mb-12 overflow-hidden rounded-sm">
          <Image
            src={vehicle.image}
            alt={vehicle.name}
            width={1200}
            height={620}
            priority
            className="h-[360px] w-full object-cover sm:h-[480px]"
          />
        </MountReveal>

        <div className="grid gap-12 sm:grid-cols-[1fr_260px]">
          <div>
            <MountReveal delay={0.12}>
              <p className="mb-6 max-w-[60ch] text-[17px] leading-relaxed text-ink">
                {vehicle.name} rental in Victoria Falls comes from {rentalsBrand}, the vehicle-hire division of{" "}
                {siteSettings.name}, based at {siteSettings.address}. We meet you at Victoria Falls Airport with the{" "}
                {vehicle.name} ready to go or deliver it to your lodge, and any cross-border paperwork is prepared before
                you collect it.
              </p>
            </MountReveal>
            {vehicle.description && (
              <MountReveal delay={0.15}>
                <p className="mb-10 max-w-[60ch] text-[17px] leading-relaxed text-muted">{vehicle.description}</p>
              </MountReveal>
            )}
            <MountReveal delay={0.16} className="sm:hidden">
              <a
                href="#enquire"
                className="mb-10 block rounded-full bg-gold px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-ink"
              >
                Request a quote
              </a>
            </MountReveal>

            {vehicle.category === "4x4" && (
              <MountReveal delay={0.18} className="mb-10 rounded-sm border border-line bg-off-white p-6">
                <p className="m-0 text-[15px] leading-relaxed">
                  <span className="font-subheading text-lg font-medium">Planning a safari to Hwange?</span>
                  <br />
                  This is the vehicle for it —{" "}
                  <Link href="/safaris/hwange-big-five" className="text-gold underline underline-offset-2">
                    see the Hwange Big Five safari
                  </Link>
                  .
                </p>
              </MountReveal>
            )}

            <MountReveal delay={0.185} className="mb-10">
              <p className="m-0 text-[15px] leading-relaxed text-muted">
                Driving yourself? Read our{" "}
                <Link href="/driving-in-zimbabwe" className="text-gold underline underline-offset-2">
                  guide to driving in Zimbabwe
                </Link>{" "}
                for roadblocks, night driving, the rainy season and fuel.
              </p>
            </MountReveal>

            <MountReveal delay={0.186} className="mb-10">
              <h2 className="mb-4 font-subheading text-xl font-medium">Hiring the {vehicle.name} in Victoria Falls</h2>
              <div className="flex max-w-[60ch] flex-col gap-4 text-[15px] leading-relaxed text-muted">
                <p className="m-0">
                  The {vehicle.name} has {[seats ? `${seats} seats` : "", ...driveText].filter(Boolean).join(", ")}
                  {unlimited ? ", and your hire comes with unlimited kilometres" : ""}. You can drive it yourself or ask for one of our drivers:
                  our chauffeur service gives you a dedicated driver for the length of your stay, day or night.
                </p>
                <p className="m-0">
                  <span className="font-medium text-ink">What you need to hire it.</span> A valid licence held for two
                  years, in English or with an international permit, plus your passport. Tell us the drivers&apos; ages
                  when you enquire. See{" "}
                  <Link href="/journal/documents-needed-rent-car-zimbabwe" className="text-gold underline underline-offset-2">
                    the documents you need to rent a car in Zimbabwe
                  </Link>
                  .
                </p>
                <p className="m-0">
                  <span className="font-medium text-ink">Where you can take it.</span>{" "}
                  {parkReady ? (
                    <>
                      It is a 4×4 built for the drive to Hwange: roughly two hours by road to the main entrance, tarred
                      most of the way, then gravel and sand inside the park (
                      <Link href="/journal/driving-victoria-falls-to-hwange" className="text-gold underline underline-offset-2">
                        driving from Victoria Falls to Hwange
                      </Link>
                      ).{" "}
                    </>
                  ) : townOnly ? (
                    <>
                      It suits Victoria Falls town and tarred roads; for park tracks such as Hwange, choose the{" "}
                      <Link href="/car-rental-victoria-falls/toyota-fortuner" className="text-gold underline underline-offset-2">
                        Toyota Fortuner
                      </Link>{" "}
                      or{" "}
                      <Link href="/car-rental-victoria-falls/hilux-double-cab" className="text-gold underline underline-offset-2">
                        Hilux Double Cab
                      </Link>
                      .{" "}
                    </>
                  ) : null}
                  Cross-border trips into South Africa, Zambia, Botswana and Namibia are permitted: we prepare the
                  cross-border letter, third-party insurance and carbon tax paperwork before collection. Read{" "}
                  <Link href="/journal/rental-car-zimbabwe-to-zambia" className="text-gold underline underline-offset-2">
                    driving a rental car from Zimbabwe to Zambia
                  </Link>{" "}
                  before you plan a crossing.
                </p>
                <p className="m-0">
                  <span className="font-medium text-ink">How the price is worked out.</span> Rates depend on the vehicle,
                  your rental dates and length, and any cross-border requirements, so send your dates for a quote. We
                  confirm the fuel policy and the deposit for your specific booking. Compare the rest of the{" "}
                  <Link href="/car-rental-victoria-falls" className="text-gold underline underline-offset-2">
                    car rental fleet in Victoria Falls
                  </Link>
                  , or add{" "}
                  <Link href="/safaris" className="text-gold underline underline-offset-2">
                    a guided safari
                  </Link>{" "}
                  or{" "}
                  <Link href="/activities" className="text-gold underline underline-offset-2">
                    activities at the Falls
                  </Link>{" "}
                  to your trip.
                </p>
              </div>
            </MountReveal>

            {vehicle.faqs && vehicle.faqs.length > 0 && (
              <MountReveal delay={0.19} className="mb-10">
                <h2 className="mb-5 font-subheading text-xl font-medium">Frequently asked questions</h2>
                <div className="flex flex-col gap-5">
                  {vehicle.faqs.map((faq) => (
                    <div key={faq.question} className="border-b border-line pb-5">
                      <div className="mb-1.5 font-subheading text-sm font-medium">{faq.question}</div>
                      <p className="m-0 text-sm leading-relaxed text-muted">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </MountReveal>
            )}

            {related.length > 0 && (
              <MountReveal delay={0.2}>
                <h2 className="mb-5 font-subheading text-xl font-medium">Other vehicles in the fleet</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {related.map((v) => (
                    <Link
                      key={v.slug}
                      href={`/car-rental-victoria-falls/${v.slug}`}
                      className="group block overflow-hidden rounded-sm border border-line transition-colors hover:border-gold"
                    >
                      <Image
                        src={v.image}
                        alt={v.name}
                        width={400}
                        height={220}
                        className="h-[120px] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                      />
                      <div className="p-3">
                        <div className="font-subheading text-sm font-medium">{v.name}</div>
                        <div className="text-xs text-muted">{v.category}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </MountReveal>
            )}

            {vehicle.relatedJournalPosts && vehicle.relatedJournalPosts.length > 0 && (
              <MountReveal delay={0.25} className="mt-10">
                <h2 className="mb-5 font-subheading text-xl font-medium">From the Journal</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {vehicle.relatedJournalPosts.map((post) => (
                    <Link
                      key={post.slug}
                      href={`/journal/${post.slug}`}
                      className="group flex gap-4 overflow-hidden rounded-sm border border-line p-3 transition-colors hover:border-gold"
                    >
                      <Image
                        src={post.image}
                        alt={post.title}
                        width={120}
                        height={120}
                        className="h-20 w-20 shrink-0 rounded-sm object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                      />
                      <div>
                        <div className="font-subheading text-sm font-medium leading-snug">{post.title}</div>
                        <div className="mt-1 text-xs text-muted line-clamp-2">{post.excerpt}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </MountReveal>
            )}
          </div>

          <MountReveal delay={0.15}>
            <div className="rounded-sm border border-line p-6">
              <div className="mb-5 grid grid-cols-2 gap-4 font-data">
                {vehicle.specs.map((spec) => (
                  <div key={spec.label}>
                    <div className="text-[9px] uppercase tracking-[0.14em] text-muted">{spec.label}</div>
                    <div className="mt-1 text-sm font-medium">{spec.value}</div>
                  </div>
                ))}
              </div>
              <p className="mb-4 text-sm leading-relaxed text-muted">
                Rates depend on your dates, rental length and any border crossings. Send them for a quote.
              </p>
              <a href="#enquire" className="block w-full rounded-full bg-gold px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-paper">
                Request a quote
              </a>
              <a
                href={whatsappLink(siteSettings.whatsapp, rentalQuoteMessage(vehicle.name))}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block w-full rounded-full border border-gold px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-ink"
              >
                Ask on WhatsApp
              </a>
            </div>
          </MountReveal>
        </div>
      </article>
      <BookingSection
        id="enquire"
        division="rentals"
        item={vehicle.name}
        vehicleOptions={allVehicles.map((v) => v.name)}
        eyebrow="Request a quote"
        headline={[vehicle.name, "check dates & rates."]}
        body="Send your pick-up and return dates, where you'd like to collect the vehicle and whether you're crossing a border. We'll confirm availability and quote you directly."
      />
    </>
  );
}
