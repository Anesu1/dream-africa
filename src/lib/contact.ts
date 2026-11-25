/** "+263 71 633 7133" → "tel:+263716337133" — dialable from any country. */
export function telHref(phone: string) {
  return `tel:+${phone.replace(/\D/g, "")}`;
}

/** "263775530678" → "+263 77 553 0678" (Zimbabwe mobile grouping; other numbers just get a +). */
export function formatWhatsapp(digits: string) {
  return /^263\d{9}$/.test(digits)
    ? `+263 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
    : `+${digits}`;
}

export type ContactInfo = { phone?: string; email?: string; whatsapp?: string };
