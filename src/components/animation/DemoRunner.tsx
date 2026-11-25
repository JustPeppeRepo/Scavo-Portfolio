"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

const DEMO_ROUTES = ["/", "/portfolio", "/servizi", "/contatti"] as const;

type DemoRoute = (typeof DEMO_ROUTES)[number];

const PX_PER_SECOND = 380;
const MIN_SCROLL_MS = 2800;
const MAX_SCROLL_MS = 14000;
/** Attesa in cima pagina prima di iniziare lo scroll. */
const PAGE_INTRO_MS = 1000;
/** Pausa a fondo pagina prima di navigare. Exit+pausa devono restare < 1s. */
const PAGE_PAUSE_MS = 100;
/** Accelerazione iniziale (ms). */
const EASE_IN_MS = 550;
/**
 * Decelerazione finale (ms). Cap < 1s − PAGE_PAUSE così il passaggio
 * alla pagina successiva avviene entro un secondo dalla fine scroll.
 */
const EASE_OUT_MS = 750;
/** Frazione minima di viewport percorsa in decelerazione (visibilità). */
const EASE_OUT_MIN_VH = 0.4;

function easeOutQuad(t: number): number {
  const u = 1 - Math.min(1, Math.max(0, t));
  return 1 - u * u;
}

function scrollDurationMs(distancePx: number): number {
  const raw = (Math.abs(distancePx) / PX_PER_SECOND) * 1000;
  return Math.min(MAX_SCROLL_MS, Math.max(MIN_SCROLL_MS, raw));
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const id = window.setTimeout(resolve, ms);
    const onAbort = () => {
      window.clearTimeout(id);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function setScrollInstant(y: number) {
  // Senza behavior esplicito, `html { scroll-behavior: smooth }` ritarda ogni frame → freeze + scatto.
  window.scrollTo({ top: y, left: 0, behavior: "auto" });
}

function withInstantScrollBehavior<T>(fn: () => Promise<T>): Promise<T> {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  return fn().finally(() => {
    root.style.scrollBehavior = prev;
  });
}

function maxScrollY(): number {
  return Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
}

function animateScroll(
  fromY: number,
  toY: number,
  durationMs: number,
  ease: (t: number) => number,
  signal: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const distance = toY - fromY;
    if (Math.abs(distance) < 2 || durationMs < 16) {
      setScrollInstant(toY);
      resolve();
      return;
    }

    const start = performance.now();
    let raf = 0;

    const onAbort = () => {
      cancelAnimationFrame(raf);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setScrollInstant(fromY + distance * ease(t));
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        signal.removeEventListener("abort", onAbort);
        resolve();
      }
    };

    raf = requestAnimationFrame(frame);
  });
}

/** Distanza riservata all’ease-out (continuità: easeOutQuad p'(0)=2 ⇒ v·T/2). */
function exitReservePx(cruiseVPxPerMs: number, outMs: number): number {
  return Math.max(48, (cruiseVPxPerMs * outMs) / 2);
}

/**
 * Crociera a velocità costante (con ease-in) verso il fondo *live*,
 * poi decelerazione dedicata. Ricalcola maxScrollY ogni frame così su
 * Portfolio (immagini che caricano) l’uscita non diventa uno scatto di recupero.
 */
async function smoothScrollTo(
  durationMs: number,
  signal: AbortSignal,
): Promise<void> {
  const startY = window.scrollY;
  let liveBottom = maxScrollY();
  if (Math.abs(liveBottom - startY) < 2) return;

  const cruiseV = Math.max(
    PX_PER_SECOND / 1000,
    Math.abs(liveBottom - startY) / durationMs,
  );
  // Su Portfolio (v alta) la riserva in px resta percepibile entro il budget <1s.
  const minVisible = window.innerHeight * EASE_OUT_MIN_VH;
  const outMsForVisible = (2 * minVisible) / cruiseV;
  const outMs = Math.min(
    EASE_OUT_MS,
    Math.max(480, Math.min(outMsForVisible, Math.floor(durationMs * 0.12))),
  );

  // Pagine corte: unica rampa ease-in → ease-out sul fondo attuale.
  if (Math.abs(liveBottom - startY) < 1100) {
    const edge = Math.min(0.28, Math.max(0.18, outMs / durationMs));
    await animateScroll(
      startY,
      liveBottom,
      durationMs,
      (t) => {
        const v = 1 / (1 - edge);
        if (t <= 0) return 0;
        if (t >= 1) return 1;
        if (t < edge) return (v / (2 * edge)) * t * t;
        if (t > 1 - edge) {
          const u = 1 - t;
          return 1 - (v / (2 * edge)) * u * u;
        }
        return (v * edge) / 2 + v * (t - edge);
      },
      signal,
    );
    const grown = maxScrollY();
    if (grown - window.scrollY > 8) {
      await animateScroll(window.scrollY, grown, outMs, easeOutQuad, signal);
    }
    return;
  }

  const cruiseBudget = Math.max(200, durationMs - outMs);
  const inMs = Math.min(EASE_IN_MS, Math.floor(cruiseBudget * 0.2));
  // Safety: non restare in crociera oltre 2× il budget (layout patologico).
  const cruiseDeadline = performance.now() + cruiseBudget * 2 + inMs;

  await new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const start = performance.now();
    let raf = 0;
    let y = startY;
    let lastNow = start;

    const onAbort = () => {
      cancelAnimationFrame(raf);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });

    const frame = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(64, Math.max(0, now - lastNow));
      lastNow = now;

      liveBottom = maxScrollY();
      const reserve = exitReservePx(cruiseV, outMs);
      const cruiseTarget = Math.max(startY, liveBottom - reserve);

      const speedGain = inMs <= 0 ? 1 : Math.min(1, elapsed / inMs);
      const speed = cruiseV * speedGain * speedGain;

      if (y < cruiseTarget) {
        y = Math.min(cruiseTarget, y + speed * dt);
        setScrollInstant(y);
      }

      // Termina solo quando siamo nella zona di uscita (non allo scadere del tempo),
      // altrimenti su Portfolio l’ease-out diventa uno scatto di recupero.
      const inExitZone = y >= cruiseTarget - 1;
      if ((inExitZone && elapsed >= inMs) || now >= cruiseDeadline) {
        signal.removeEventListener("abort", onAbort);
        resolve();
        return;
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
  });

  const endY = maxScrollY();
  await animateScroll(window.scrollY, endY, outMs, easeOutQuad, signal);
}

async function waitForPath(
  expected: DemoRoute,
  getPath: () => string,
  signal: AbortSignal,
): Promise<void> {
  const deadline = performance.now() + 8000;
  while (getPath() !== expected) {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    if (performance.now() > deadline) {
      throw new Error(`Timeout waiting for route ${expected}`);
    }
    await sleep(50, signal);
  }
}

async function waitForNextPaint(): Promise<void> {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

async function scrollPageFully(signal: AbortSignal): Promise<void> {
  await waitForNextPaint();

  setScrollInstant(0);
  await waitForNextPaint();
  await sleep(PAGE_INTRO_MS, signal);

  // Misura DOPO l’intro: su Portfolio le immagini hanno già layout stabile.
  const maxY = maxScrollY();
  if (maxY < 8) {
    await sleep(PAGE_PAUSE_MS, signal);
    return;
  }

  await smoothScrollTo(scrollDurationMs(maxY), signal);
  await sleep(PAGE_PAUSE_MS, signal);
}

/** UI nascosta: avvia/ferma con S o Spazio. */
export function DemoRunner() {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const runDemo = useCallback(async () => {
    if (abortRef.current) {
      stop();
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;

    try {
      await withInstantScrollBehavior(async () => {
        for (let i = 0; i < DEMO_ROUTES.length; i++) {
          const route = DEMO_ROUTES[i];
          const nextRoute = DEMO_ROUTES[i + 1];

          if (pathnameRef.current !== route) {
            router.push(route);
            await waitForPath(route, () => pathnameRef.current, signal);
          }

          // Prefetch della pagina successiva mentre si scrolla (taglia il gap a fine pagina).
          if (nextRoute) {
            router.prefetch(nextRoute);
          }

          await scrollPageFully(signal);
        }

        await sleep(600, signal);
      });
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        console.error("[DemoRunner]", err);
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, [router, stop]);

  const runDemoRef = useRef(runDemo);
  useEffect(() => {
    runDemoRef.current = runDemo;
  }, [runDemo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;

      const key = e.key.toLowerCase();
      if (key !== "s" && e.code !== "Space") return;

      e.preventDefault();
      void runDemoRef.current();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return null;
}
