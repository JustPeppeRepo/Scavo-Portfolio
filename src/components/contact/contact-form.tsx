"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  submitContactForm,
  type ContactFormState,
} from "@/actions/contact";

const fieldClass =
  "w-full border border-accent/40 bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-accent ";

const initialContactFormState: ContactFormState = { ok: false };

function openMailto(url: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState<
    ContactFormState,
    FormData
  >(submitContactForm, initialContactFormState);
  const lastOpenedUrl = useRef<string | null>(null);

  useEffect(() => {
    if (pending) {
      lastOpenedUrl.current = null;
    }
  }, [pending]);

  useEffect(() => {
    if (!state.ok || !state.mailtoUrl) return;
    if (lastOpenedUrl.current === state.mailtoUrl) return;
    lastOpenedUrl.current = state.mailtoUrl;
    openMailto(state.mailtoUrl);
  }, [state]);

  return (
    <form action={formAction} className="space-y-4 " lang="it" noValidate>
      {/* Honeypot anti-bot: nascosto da CSS, non compilare */}
      <div
        className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden"
        aria-hidden
      >
        <label htmlFor="contact-website">Sito web</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div>
        <label htmlFor="contact-name" className="sr-only">
          Nome
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={100}
          placeholder="Nome"
          className={fieldClass}
          disabled={pending}
          spellCheck={false}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="sr-only">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="Email"
          className={fieldClass}
          disabled={pending}
          spellCheck={false}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="sr-only">
          Messaggio
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          maxLength={1500}
          placeholder="Messaggio"
          className={`${fieldClass} min-h-32 resize-y`}
          disabled={pending}
          spellCheck={false}
        />
      </div>

      <label
        htmlFor="contact-privacy"
        className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted sm:text-sm"
      >
        <input
          id="contact-privacy"
          type="checkbox"
          name="privacy"
          value="on"
          className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
          required
          disabled={pending}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "contact-form-error" : undefined}
        />
        <span>
          Ho preso visione della{" "}
          <Link
            href="/privacy"
            className="underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <p className="text-xs leading-relaxed text-muted">
        Inviando questo messaggio accetti il trattamento dei dati per ricevere
        risposta. Leggi la{" "}
        <Link
          href="/privacy"
          className="underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {state.error ? (
        <p
          id="contact-form-error"
          className="text-xs text-red-700 dark:text-red-400"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      {state.ok && state.mailtoUrl ? (
        <p className="text-xs text-muted" role="status">
          Si apre il client email per completare l&apos;invio. Se non succede
          nulla,{" "}
          <a
            href={state.mailtoUrl}
            className="underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent"
          >
            clicca qui
          </a>
          .
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="border border-accent/60 bg-surface px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-foreground transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        {pending ? "Verifica…" : "Invia messaggio"}
      </button>
    </form>
  );
}
