import type { FormEvent } from "react";

/** Who runs Midnight, as registered. */
export const COMPANY = {
  name: "Midnight Solutions LLP",
  address: "B-10, 1st Floor, Mahendru Enclave, Delhi 110009",
  fssai: "13325008000725",
  email: "wecare@midnightbinge.com",
  phone: "+91 92170 20447",
  phoneHref: "tel:+919217020447",
};

/** Builds a link that opens a ready-written email to the Midnight team. */
export function mailto(subject: string, body = ""): string {
  return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Opens the visitor's email app with what they typed. The site has no backend to post to. */
export function emailForm(event: FormEvent<HTMLFormElement>, subject: string): void {
  event.preventDefault();
  const lines = [...new FormData(event.currentTarget).entries()]
    .filter(([, value]) => String(value).trim())
    .map(([label, value]) => `${label}: ${value}`);
  window.location.href = mailto(subject, lines.join("\n\n"));
}
