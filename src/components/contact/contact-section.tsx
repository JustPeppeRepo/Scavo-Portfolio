"use client";

import { useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { REVEAL_TRANSITION } from "@/components/animation/reveal";
import { siteConfig } from "@/lib/data/site";
import { InstagramCategoryLabel } from "@/components/layout/instagram-category-label";
import { ContactForm } from "@/components/contact/contact-form";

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

function MapPinIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" />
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

const subscribe = () => () => {};

function useMapConsent() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("mapConsent") === "1", // client
    () => false // server: stesso valore del primo render
  );
}

function ContactMap() {

  const hasConsent = useMapConsent();
  const [clicked, setClicked] = useState(true);
  const showMap = hasConsent || clicked;
  const embedSrc =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3137.7038555281147!2d13.183945275711364!3d38.14707857189403!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1319ed5e622382f7%3A0xb7eeaee0c93d7dab!2sSimona%20Scavo%20Fotografia!5e0!3m2!1sit!2sit!4v1783687481411!5m2!1sit!2sit";

  return (
    <div className="relative w-full px-4 sm:px-6 lg:px-8">
      <div className="relative w-full">
        <div
          className="pointer-events-none absolute -left-3 -top-3 h-full w-full border border-accent/40 sm:-left-4 sm:-top-4"
          aria-hidden
        />

        <div className="relative overflow-hidden border border-accent/60 bg-surface">
          <div className="relative aspect-[16/10] w-full sm:aspect-[21/9]">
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
                onClick={() => setClicked(true)}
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
          className="@container min-w-0 md:col-span-6 lg:col-span-5 lg:max-w-lg"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...REVEAL_TRANSITION }}
        >
          <h2 className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            Hai un progetto in mente?
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:mt-8 md:text-lg">
            Sono sempre interessata a nuove collaborazioni: la mia specialità è{" "}
            <strong>maternity, newborn e smash cake</strong>, ma realizzo anche
            servizi per famiglia, eventi, still life e visual branding. Scrivimi
            per discutere il tuo progetto.
            <br />
            Ricevo in studio <strong>solo su prenotazione</strong> in modo da garantirvi un servizio personalizzato e riservato.
          </p>

          <ul className="mt-7 list-none space-y-3 sm:mt-7 sm:space-y-4">
            <li>
              <a
                href={address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-lg leading-relaxed text-muted transition-colors hover:text-accent sm:text-xl md:text-2xl"
              >
                <MapPinIcon />{address.display}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 text-lg leading-relaxed text-muted transition-colors hover:text-accent sm:text-xl md:text-2xl"
              >
                <MailIcon />{email}
              </a>
            </li>
            <li>
              <a
                href={`tel:${phone.tel}`}
                className="flex items-center gap-3 text-lg leading-relaxed text-muted transition-colors hover:text-accent sm:text-xl md:text-2xl"
              >
                <PhoneIcon />{phone.display}
              </a>
            </li>
          </ul>

          <div className="mt-8 flex items-start gap-2 sm:mt-10">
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
          className="min-w-0 md:col-span-6 lg:col-span-5 lg:col-start-7 xl:col-span-4 xl:col-start-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...REVEAL_TRANSITION, delay: 0.06 }}
        >
          <div className="relative">
            <div
              className="pointer-events-none absolute -left-3 -top-3 h-full w-full border border-accent/40 sm:-left-4 sm:-top-4"
              aria-hidden
            />

            <div className="relative border border-accent/60 p-5 sm:p-6 lg:p-8">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
                Scrivimi
              </p>
              <ContactForm />
            </div>
          </div>
        </motion.div>

          <motion.div
            className="min-w-0 md:col-span-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...REVEAL_TRANSITION, delay: 0.12 }}
          >
            <ContactMap />
          </motion.div>
      </div>
    </section>
  );
}
