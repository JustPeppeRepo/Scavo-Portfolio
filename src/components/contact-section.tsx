"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { EASE } from "@/components/reveal";
import { siteConfig } from "@/lib/site";

function InstagramIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.5L3 21l2.2-5.5A8.5 8.5 0 1 1 21 11.5z" />
      <path d="M9.5 10.5c.5 1.2 1.5 2.2 2.7 2.7" />
    </svg>
  );
}

const socialItems = [
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "whatsapp", label: "WhatsApp", Icon: WhatsAppIcon },
] as const;

function SocialIconLink({
  href,
  label,
  Icon,
}: {
  href: string;
  label: string;
  Icon: () => React.JSX.Element;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-12 w-12 items-center justify-center border border-accent/60 bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
    >
      <Icon />
    </a>
  );
}

function ContactMap() {
  return (
    <div className="relative w-full px-4 sm:px-6 lg:px-8">
      <div
        className="pointer-events-none absolute -left-3 -top-3 h-full w-full border border-accent/40 sm:-left-4 sm:-top-4 md:left-0 md:top-0"
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-full overflow-hidden border border-accent/60 bg-surface lg:max-w-md xl:max-w-lg">
        <div className="relative aspect-[4/3] w-full lg:aspect-[3/2]">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3137.7038555281147!2d13.183945275711364!3d38.14707857189403!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1319ed5e622382f7%3A0xb7eeaee0c93d7dab!2sSimona%20Scavo%20Fotografia!5e0!3m2!1sit!2sit!4v1783687481411!5m2!1sit!2sit"
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="Simona Scavo Fotografia"
            allowFullScreen
          />
        </div>

        <div
          className="pointer-events-none absolute inset-3 border border-accent/25 sm:inset-4"
          aria-hidden
        />
      </div>
    </div>
  );
}

export function ContactSection() {
  const { email, social } = siteConfig;

  return (
    <section className="px-6 pb-12 pt-2 sm:px-10 md:px-16 lg:px-20 md:pb-24 md:pt-4">
      <div className="grid gap-10 md:grid-cols-12 md:items-start md:gap-8 lg:gap-12 xl:gap-16">
        <motion.div
          className="@container min-w-0 md:col-span-5 lg:col-span-4 lg:max-w-sm xl:max-w-md"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            Hai un progetto in mente?
          </p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:mt-8 md:text-lg">
            Sono sempre interessata a nuove collaborazioni in moda, ritratti,
            editoriale e campagne visive. Scrivimi per discutere il tuo
            progetto.
            <br />
            Ricevo in studio solo su{" "}
            <strong className="font-medium text-foreground">prenotazione</strong>
            .
          </p>

          <a
            href={`mailto:${email}`}
            className="mt-8 block max-w-full whitespace-nowrap font-display text-[clamp(1.25rem,8.26cqw,3rem)] italic transition-colors hover:text-accent sm:mt-10"
          >
            {email}
          </a>

          <div className="mt-8 flex gap-3 sm:mt-10">
            {socialItems.map(({ key, label, Icon }) => (
              <SocialIconLink
                key={key}
                href={social[key]}
                label={label}
                Icon={Icon}
              />
            ))}
          </div>

          <Link
            href="/portfolio"
            className="mt-10 inline-block text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:mt-12 sm:tracking-[0.3em]"
          >
            ← Vedi portfolio
          </Link>
        </motion.div>

        <motion.div
          className="min-w-0 px-2 sm:px-4 md:col-span-7 lg:col-span-7 lg:px-6"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          <ContactMap />
        </motion.div>
      </div>
    </section>
  );
}
