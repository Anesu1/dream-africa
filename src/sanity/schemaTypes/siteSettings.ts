import { defineField, defineType } from "sanity";

export default defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  groups: [
    { name: "general", title: "General", default: true },
    { name: "brands", title: "Brands" },
    { name: "navigation", title: "Navigation & Footer" },
  ],
  fields: [
    defineField({ group: "general", name: "name", title: "Company name", type: "string", validation: (r) => r.required() }),
    defineField({ group: "general", name: "tagline", type: "string", validation: (r) => r.required() }),
    defineField({ group: "general", name: "address", type: "string", validation: (r) => r.required() }),
    defineField({ group: "general", name: "founded", title: "Founded year", type: "number", validation: (r) => r.required() }),
    defineField({ group: "general", name: "copyright", title: "Footer copyright line", type: "string", validation: (r) => r.required() }),
    defineField({
      group: "general",
      name: "whatsapp",
      title: "WhatsApp number",
      description: "Digits only, with country code, no + or spaces (e.g. 263775530678). Every \"book\"/\"plan your journey\" button on the site links here.",
      type: "string",
      validation: (r) => r.required().regex(/^\d+$/, { name: "digits only" }),
    }),
    defineField({
      group: "general",
      name: "phone",
      title: "Phone number",
      description: "Shown on the site and used for click-to-call. International format with spaces, e.g. +263 71 633 7133.",
      type: "string",
      validation: (r) => r.regex(/^\+\d[\d ]{6,}$/, { name: "international format" }),
    }),
    defineField({
      group: "general",
      name: "email",
      title: "Enquiries email",
      description: "Shown on the site as a direct contact. Enquiry-form emails are delivered via the ENQUIRY_TO_EMAIL server setting, not this field.",
      type: "string",
      validation: (r) => r.email(),
    }),
    defineField({
      group: "brands",
      name: "brandSafaris",
      title: "Safaris brand",
      type: "brandInfo",
      validation: (r) => r.required(),
    }),
    defineField({
      group: "brands",
      name: "brandRentals",
      title: "Rentals brand",
      type: "brandInfo",
      validation: (r) => r.required(),
    }),
    defineField({
      group: "navigation",
      name: "navLinks",
      title: "Main navigation links",
      type: "array",
      of: [{ type: "navLinkItem" }],
    }),
    defineField({
      group: "navigation",
      name: "footerSafarisLinks",
      title: "Footer — Safaris column links",
      type: "array",
      of: [{ type: "navLinkItem" }],
    }),
    defineField({
      group: "navigation",
      name: "footerRentalsLinks",
      title: "Footer — Eden Car Rental column links",
      type: "array",
      of: [{ type: "navLinkItem" }],
    }),
    defineField({
      group: "general",
      name: "trustIndicators",
      title: "Trust indicators (footer marquee)",
      type: "array",
      of: [{ type: "string" }],
    }),
  ],
  preview: {
    prepare() {
      return { title: "Site Settings" };
    },
  },
});
