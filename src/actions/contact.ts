"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getUpstashRedisRest } from "@/lib/env";
import { checkRateLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site";

/** Max aperture mailto per IP nella finestra temporale. */
const CONTACT_LIMIT = 3;
const CONTACT_WINDOW_MS = 60 * 60 * 1000; // 1 ora

export type ContactFormState = {
  ok: boolean;
  error?: string;
  mailtoUrl?: string;
  retryAfterSec?: number;
};

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Inserisci il nome.")
    .max(100, "Nome troppo lungo."),
  email: z
    .string()
    .trim()
    .email("Indirizzo email non valido.")
    .max(254, "Email troppo lunga."),
  message: z
    .string()
    .trim()
    .min(10, "Il messaggio deve avere almeno 10 caratteri.")
    .max(1500, "Messaggio troppo lungo."),
  privacy: z.literal("on", {
    error: "Devi accettare la Privacy Policy.",
  }),
});

function clientIpFromHeaders(headerStore: Headers): string {
  const forwarded = headerStore.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headerStore.get("x-real-ip") ?? "unknown";
}

function buildMailtoUrl(name: string, email: string, message: string): string {
  const subject = encodeURIComponent(`Richiesta da ${name}`);
  const body = encodeURIComponent(
    `Nome: ${name}\nEmail: ${email}\n\n${message}`
  );
  return `mailto:${siteConfig.email}?subject=${subject}&body=${body}`;
}

export async function submitContactForm(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  // Honeypot: i bot compilano campi nascosti; rispondiamo come successo senza mailto.
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot) {
    return { ok: true };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
    privacy: formData.get("privacy"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dati non validi.",
    };
  }

  const headerStore = await headers();
  const ip = clientIpFromHeaders(headerStore);

  const { allowed, retryAfterSec } = await checkRateLimit(
    `contact:mailto:${ip}`,
    CONTACT_LIMIT,
    CONTACT_WINDOW_MS,
    getUpstashRedisRest()
  );

  if (!allowed) {
    const minutes = Math.max(1, Math.ceil(retryAfterSec / 60));
    return {
      ok: false,
      error: `Hai raggiunto il limite di ${CONTACT_LIMIT} messaggi all'ora. Riprova tra circa ${minutes} minut${minutes === 1 ? "o" : "i"}.`,
      retryAfterSec,
    };
  }

  const { name, email, message } = parsed.data;

  return {
    ok: true,
    mailtoUrl: buildMailtoUrl(name, email, message),
  };
}
