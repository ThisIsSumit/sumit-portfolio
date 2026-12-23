import { getEnv } from './env';

/*
 * Click tracking for the /hire page. Works with Plausible (recommended: no cookies, so no
 * consent banner for UK/EU visitors) or Google Analytics 4. Turn one on with an env variable:
 *   VITE_PLAUSIBLE_DOMAIN="thisissumit.github.io"   or   VITE_GA4_ID="G-XXXXXXXXXX"
 * Without either, track() does nothing (and logs to the console in development).
 */

type Props = Record<string, string>;
type Plausible = ((event: string, options?: { props?: Props }) => void) & { q?: unknown[] };

declare global {
  interface Window {
    plausible?: Plausible;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Sends one event, e.g. track('Book a call', { location: 'hero' }). */
export function track(event: string, props: Props = {}) {
  window.plausible?.(event, { props });
  // GA4 event names: lower case with underscores ("book_a_call").
  window.gtag?.('event', event.toLowerCase().replace(/\W+/g, '_'), props);
  if (import.meta.env.DEV) console.info('[track]', event, props);
}

function addScript(src: string, attrs: Record<string, string> = {}) {
  const script = document.createElement('script');
  script.src = src;
  script.defer = true;
  for (const [k, v] of Object.entries(attrs)) script.setAttribute(k, v);
  document.head.append(script);
}

let ready = false;

/**
 * Installs the Plausible / GA4 command queues, so events sent from now on are kept until the
 * real script arrives. Cheap and synchronous: no network.
 */
export function setupAnalytics() {
  if (ready) return;
  ready = true;
  if (getEnv('VITE_PLAUSIBLE_DOMAIN')) {
    // Plausible's documented snippet.
    window.plausible ??= Object.assign(
      (...args: unknown[]) => {
        (window.plausible!.q ??= []).push(args);
      },
      { q: [] as unknown[] },
    );
  }
  if (getEnv('VITE_GA4_ID')) {
    window.dataLayer ??= [];
    window.gtag ??= function gtag() {
      // gtag.js expects the `arguments` object itself, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
}

/** Loads the analytics script, if one is configured. Call after the first paint. */
export function loadAnalytics() {
  setupAnalytics();
  const plausibleDomain = getEnv('VITE_PLAUSIBLE_DOMAIN');
  const ga4Id = getEnv('VITE_GA4_ID');
  if (plausibleDomain) {
    addScript('https://plausible.io/js/script.js', { 'data-domain': plausibleDomain });
  }
  if (ga4Id) {
    window.gtag!('js', new Date());
    window.gtag!('config', ga4Id);
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`);
  }
}

/** Sends a track() event for every click on a [data-track] element, static or hydrated. */
export function trackClicks() {
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
    if (!el?.dataset.track) return;
    let props: Props = {};
    try {
      props = JSON.parse(el.dataset.trackProps ?? '{}');
    } catch {
      /* malformed props: send the event without them */
    }
    track(el.dataset.track, props);
  });
}
