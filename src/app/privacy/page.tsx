/**
 * Privacy Policy `/privacy`
 *
 * Componenti: SiteNav, Footer; Link (next/link)
 * Config: siteConfig.dataController
 * SEO: createPageMetadata, revalidate 3600s
 */
import Link from "next/link";
import { SiteNav } from "@/components/layout/site-nav";
import { Footer } from "@/components/layout/footer";
import { createPageMetadata } from "@/lib/data/metadata";
import { siteConfig } from "@/lib/data/site";

export const metadata = createPageMetadata({
  title: "Privacy Policy",
  description: `Informativa sulla privacy e sul trattamento dei dati personali di ${siteConfig.name}.`,
  path: "/privacy",
});

export const revalidate = 3600;

const sectionClass = "space-y-3";
const headingClass =
  "font-display text-xl italic tracking-tight text-foreground sm:text-2xl";
const bodyClass = "text-sm leading-relaxed text-muted sm:text-base";

export default function PrivacyPage() {
  const { firstName, lastName, email } = siteConfig.dataController;
  const lastUpdated = "5 agosto 2026";

  return (
    <main id="main-content">
      <header className="relative px-6 pb-8 pt-6 sm:px-10 md:px-16 lg:px-20">
        <SiteNav animate={false} />
        <div className="mt-12 sm:mt-16">
          <h1 className="font-display text-[clamp(2.5rem,12vw,6rem)] leading-[0.9] tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-muted">
            Ultimo aggiornamento: {lastUpdated}
          </p>
        </div>
      </header>

      <article className="mx-auto max-w-3xl space-y-10 px-6 pb-16 sm:px-10 md:px-16 lg:px-20 md:pb-24">
        <section className={sectionClass}>
          <h2 className={headingClass}>1. Titolare del trattamento</h2>
          <p className={bodyClass}>
            Il Titolare del trattamento dei dati personali è:
          </p>
          <ul className={`${bodyClass} list-none space-y-1 border border-border bg-surface px-4 py-4`}>
            <li>
              <span className="text-foreground">Nome:</span> {firstName}
            </li>
            <li>
              <span className="text-foreground">Cognome:</span> {lastName}
            </li>
            <li>
              <span className="text-foreground">Email:</span>{" "}
              <a
                href={`mailto:${email}`}
                className="underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent"
              >
                {email}
              </a>
            </li>
          </ul>
          <p className={bodyClass}>
            Per qualsiasi richiesta relativa ai tuoi dati personali puoi
            contattare il Titolare all&apos;indirizzo email indicato sopra.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>2. Tipologie di dati raccolti</h2>
          <p className={bodyClass}>
            Attraverso il form di contatto del sito possono essere raccolti i
            seguenti dati personali:
          </p>
          <ul className={`${bodyClass} list-disc space-y-1 pl-5`}>
            <li>Nome</li>
            <li>Indirizzo email</li>
            <li>Messaggio / contenuto della richiesta</li>
          </ul>
          <p className={bodyClass}>
            Se ci contatti tramite email, telefono o WhatsApp, trattiamo i dati
            che ci comunichi volontariamente (ad esempio nome, numero di
            telefono, indirizzo email e contenuto della conversazione) al solo
            fine di rispondere alla tua richiesta.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>3. Finalità e base giuridica</h2>
          <p className={bodyClass}>
            I dati raccolti tramite il form di contatto (Nome, Email, Messaggio)
            vengono utilizzati <strong className="font-medium text-foreground">esclusivamente per rispondere alle richieste
            dell&apos;utente</strong> e gestire eventuali comunicazioni relative
            ai servizi fotografici. Non vengono utilizzati per marketing
            automatizzato né per profilazione.
          </p>
          <p className={bodyClass}>
            La base giuridica del trattamento è il consenso dell&apos;interessato
            (art. 6, par. 1, lett. a del GDPR) e/o l&apos;esecuzione di misure
            precontrattuali adottate su richiesta dell&apos;interessato (art. 6,
            par. 1, lett. b del GDPR).
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>4. Destinatari e cessione a terzi</h2>
          <p className={bodyClass}>
            I dati personali <strong className="font-medium text-foreground">non vengono ceduti a terzi</strong> per finalità
            commerciali o di marketing. Possono essere trattati, ove necessario,
            da fornitori tecnici che erogano servizi essenziali al funzionamento
            del sito o all&apos;invio dei messaggi (ad esempio hosting o servizi
            di invio email), esclusivamente per conto del Titolare e nei limiti
            delle finalità indicate.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>5. Cookie e tracciamento</h2>
          <p className={bodyClass}>
            Questo sito <strong className="font-medium text-foreground">non utilizza cookie di profilazione né strumenti
            di tracciamento pubblicitario di terze parti</strong>.
          </p>
          <p className={bodyClass}>
            Possono essere utilizzati esclusivamente cookie tecnici o strumenti
            analoghi strettamente necessari al funzionamento del sito (ad esempio
            preferenza tema chiaro/scuro) e, ove presenti, metriche aggregate e
            anonime di performance che non consentono la profilazione
            dell&apos;utente.
          </p>
          <p className={bodyClass}>
            La mappa di Google Maps nella pagina Contatti viene caricata solo
            dopo un&apos;azione esplicita dell&apos;utente (&quot;Apri
            mappa&quot;). Fino a quel momento non vengono caricati contenuti di
            Google Maps.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>6. Conservazione dei dati</h2>
          <p className={bodyClass}>
            I dati delle richieste di contatto sono conservati per il tempo
            strettamente necessario a gestire la comunicazione e, in ogni caso,
            non oltre quanto richiesto da eventuali obblighi di legge. In assenza
            di ulteriori rapporti, i messaggi possono essere eliminati dopo un
            periodo ragionevole dalla chiusura della richiesta.
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>7. Diritti dell&apos;interessato</h2>
          <p className={bodyClass}>
            Ai sensi degli artt. 15–22 del GDPR, hai il diritto di:
          </p>
          <ul className={`${bodyClass} list-disc space-y-1 pl-5`}>
            <li>accedere ai tuoi dati personali;</li>
            <li>chiederne la rettifica o la cancellazione;</li>
            <li>limitare o opporti al trattamento;</li>
            <li>richiedere la portabilità dei dati, ove applicabile;</li>
            <li>revocare il consenso in qualsiasi momento, senza pregiudicare
              la liceità del trattamento basata sul consenso prima della
              revoca.</li>
          </ul>
          <p className={bodyClass}>
            Per esercitare i tuoi diritti, scrivi a{" "}
            <a
              href={`mailto:${email}`}
              className="underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent"
            >
              {email}
            </a>
            . Hai inoltre il diritto di proporre reclamo all&apos;Autorità
            Garante per la protezione dei dati personali (
            <a
              href="https://www.garanteprivacy.it"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent"
            >
              www.garanteprivacy.it
            </a>
            ).
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={headingClass}>8. Modifiche</h2>
          <p className={bodyClass}>
            Questa informativa può essere aggiornata. La data di ultimo
            aggiornamento è indicata in cima alla pagina. Ti invitiamo a
            consultarla periodicamente.
          </p>
        </section>

        <p className="pt-4 text-xs uppercase tracking-[0.2em] text-muted">
          <Link
            href="/contatti"
            className="transition-colors hover:text-accent"
          >
            ← Torna ai contatti
          </Link>
        </p>
      </article>

      <Footer />
    </main>
  );
}
