"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { EASE } from "@/components/reveal";
import { siteConfig } from "@/lib/site";
import { InstagramCategoryLabel } from "@/components/instagram-category-label";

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
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.5L3 21l2.2-5.5A8.5 8.5 0 1 1 21 11.5z" />
      <g transform="translate(12 12) scale(0.88) translate(-12 -12)">
        <path d="M7.943 6.7c-.74 0-1.34.62-1.23 1.39.22 1.44.86 4.08 2.75 5.99 1.98 2 4.82 2.85 6.36 3.19.8.18 1.47-.45 1.47-1.23v-1.82c0-.12-.08-.24-.2-.28l-1.96-.75a.2.2 0 0 0-.16-.01l-1.98.39c-1.27-.66-2.05-1.4-2.51-2.52l.37-2.01a.2.2 0 0 0-.01-.16l-.74-1.97a.28.28 0 0 0-.28-.2H7.943z" />
      </g>
    </svg>
  );
}

const socialItems = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "whatsapp", label: "WhatsApp", Icon: WhatsAppIcon },
] as const;

function SocialIconLink({
  href,
  label,
  Icon,
  variant = "default",
  category,
}: {
  href: string;
  label: string;
  Icon: () => React.JSX.Element;
  variant?: "default" | "maternity";
  category?: React.ReactNode;
}) {
  const variantClasses =
    variant === "maternity"
      ? "border-pink-300/70 bg-pink-50 text-pink-600 hover:border-pink-400 hover:text-pink-700 dark:border-pink-400/50 dark:bg-pink-950/40 dark:text-pink-300 dark:hover:border-pink-300 dark:hover:text-pink-200"
      : "border-accent/60 bg-surface text-muted hover:border-accent hover:text-accent";

  const categoryClasses =
    variant === "maternity"
      ? "text-pink-600 dark:text-pink-300"
      : "text-muted";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex shrink-0 flex-col items-center gap-1"
    >
      <span
        className={`flex h-12 w-12 items-center justify-center border transition-colors ${variantClasses}`}
      >
        <Icon />
      </span>
      {category ? (
        <span
          className={`text-[0.55rem] uppercase tracking-[0.12em] ${categoryClasses}`}
        >
          {category}
        </span>
      ) : null}
    </a>
  );
}

function ContactMap() {
  const [showMap, setShowMap] = useState(false);
  const embedSrc =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3137.7038555281147!2d13.183945275711364!3d38.14707857189403!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1319ed5e622382f7%3A0xb7eeaee0c93d7dab!2sSimona%20Scavo%20Fotografia!5e0!3m2!1sit!2sit!4v1783687481411!5m2!1sit!2sit";

  return (
    <div className="relative flex h-full w-full flex-col px-4 sm:px-6 lg:px-8">
      <div className="relative min-h-0 flex-1">
        <div
          className="pointer-events-none absolute -left-3 -top-3 h-full w-full border border-accent/40 sm:-left-4 sm:-top-4 md:left-0 md:top-0"
          aria-hidden
        />

        <div className="relative mx-auto w-full max-w-full overflow-hidden border border-accent/60 bg-surface md:mx-0">
          <div className="relative aspect-[4/3] w-full min-h-[280px]">
            {showMap ? (
              <iframe
                src={embedSrc}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="Simona Scavo Fotografia"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowMap(true)}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface px-6 text-center transition-colors hover:bg-background"
                aria-label="Apri mappa Google"
              >
                <span className="text-xs uppercase tracking-[0.25em] text-muted">
                  Studio · Carini (PA)
                </span>
                <span className="border border-accent/60 px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-foreground">
                  Apri mappa
                </span>
              </button>
            )}
          </div>

          <div
            className="pointer-events-none absolute inset-3 border border-accent/25 sm:inset-4"
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
}

export function ContactSection() {
  const { email, phone, address, social } = siteConfig;

  return (
    <section className="px-6 pb-12 pt-2 sm:px-10 md:px-16 lg:px-20 md:pb-24 md:pt-4">
      <div className="grid gap-10 md:grid-cols-12 md:items-start md:gap-8 lg:gap-12 xl:gap-16">
        <motion.div
          className="@container min-w-0 md:col-span-5 md:row-start-1 lg:col-span-4 lg:max-w-sm xl:max-w-md"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE }}
        >
          <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            Hai un progetto in mente?
          </p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:mt-8 md:text-lg">
            Sono sempre interessata a nuove collaborazioni: la mia specialità è{" "}
            <strong>maternity, newborn e smash cake</strong>, ma realizzo anche
            servizi per famiglia, eventi, still life e visual branding. Scrivimi
            per discutere il tuo progetto.
            <br />
            <strong className="text-sm font-semibold text-foreground underline sm:text-base md:text-lg">
              Ricevo in studio solo su prenotazione.
            </strong>
          </p>

          <a
            href={address.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block max-w-full font-display text-[clamp(1rem,6.5cqw,1.375rem)] italic transition-colors hover:text-accent sm:mt-5 md:text-[clamp(1.25rem,8.26cqw,3rem)]"
          >
            {address.display}
          </a>

          <a
            href={`mailto:${email}`}
            className="mt-3 block max-w-full font-display text-[clamp(1rem,6.5cqw,1.375rem)] italic transition-colors hover:text-accent sm:mt-4 md:whitespace-nowrap md:text-[clamp(1.25rem,8.26cqw,3rem)]"
          >
            {email}
          </a>

          <a
            href={`tel:${phone.tel}`}
            className="mt-3 block max-w-full font-display text-[clamp(1rem,6.5cqw,1.375rem)] italic transition-colors hover:text-accent sm:mt-4 md:whitespace-nowrap md:text-[clamp(1.25rem,8.26cqw,3rem)]"
          >
            {phone.display}
          </a>
        </motion.div>

        <motion.div
          className="min-w-0 md:col-span-5 md:row-start-2 lg:col-span-4 lg:max-w-sm xl:max-w-md"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE }}
        >
          <div className="mt-8 flex items-start gap-2 sm:mt-10 md:mt-0">
            <SocialIconLink
              href={social.instagram}
              label={siteConfig.instagramCategories.general.ariaLabel}
              Icon={InstagramIcon}
              category={
                <InstagramCategoryLabel
                  lines={siteConfig.instagramCategories.general.lines}
                />
              }
            />
            {socialItems.map(({ key, label, Icon }) => (
              <SocialIconLink
                key={key}
                href={social[key]}
                label={label}
                Icon={Icon}
              />
            ))}
            <SocialIconLink
              href={social.instagramMaternity}
              label={siteConfig.instagramCategories.maternity.ariaLabel}
              Icon={InstagramIcon}
              variant="maternity"
              category={
                <InstagramCategoryLabel
                  lines={siteConfig.instagramCategories.maternity.lines}
                />
              }
            />
          </div>
        </motion.div>

        <motion.div
          className="min-w-0 md:col-span-5 md:row-start-3 lg:col-span-4 lg:max-w-sm xl:max-w-md"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE }}
        >
          <Link
            href="/portfolio"
            className="mt-10 inline-block text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:mt-12 sm:tracking-[0.3em] md:mt-8"
          >
            ← Vedi portfolio
          </Link>
        </motion.div>

        <motion.div
          className="min-w-0 px-2 sm:px-4 md:col-span-7 md:col-start-6 md:row-start-1 md:row-end-3 md:flex md:h-full md:min-h-0 md:self-stretch lg:col-span-8 lg:col-start-5 lg:px-6"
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
