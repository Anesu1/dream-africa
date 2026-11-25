import { formatWhatsapp, telHref, type ContactInfo } from "@/lib/contact";
import { whatsappLink } from "@/lib/whatsapp";

// Direct contact routes, shown beside every enquiry form and in the footer so a visitor is never
// limited to a form that might fail. Each line only renders when the CMS has that detail.
export default function ContactDetails({
  contact,
  whatsappMessage,
  className = "",
}: {
  contact: ContactInfo;
  whatsappMessage: string;
  className?: string;
}) {
  const { phone, email, whatsapp } = contact;
  if (!phone && !email && !whatsapp) return null;
  const row = "flex items-baseline gap-3";
  const label = "w-20 shrink-0 text-[10px] uppercase tracking-[0.2em] text-gold";
  const link = "underline-offset-4 transition-colors hover:text-gold hover:underline";

  return (
    <ul className={`m-0 flex list-none flex-col gap-2.5 p-0 text-sm ${className}`}>
      {phone && (
        <li className={row}>
          <span className={label}>Call</span>
          <a href={telHref(phone)} className={link}>
            {phone}
          </a>
        </li>
      )}
      {email && (
        <li className={row}>
          <span className={label}>Email</span>
          <a href={`mailto:${email}`} className={`${link} [overflow-wrap:anywhere]`}>
            {email}
          </a>
        </li>
      )}
      {whatsapp && (
        <li className={row}>
          <span className={label}>WhatsApp</span>
          <a
            href={whatsappLink(whatsapp, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            data-wa-location="contact_details"
            className={link}
          >
            {formatWhatsapp(whatsapp)}
          </a>
        </li>
      )}
    </ul>
  );
}
