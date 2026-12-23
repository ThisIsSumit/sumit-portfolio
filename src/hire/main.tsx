import { loadAnalytics, setupAnalytics, trackClicks } from '../lib/analytics';
import { afterFirstPaint } from '../lib/afterFirstPaint';
import './hire.css';

/*
 * /hire entry. The page arrives as pre-rendered HTML and paints without JavaScript, so React and
 * hydration (./boot) and the analytics script load only after that first paint: nothing competes
 * with it. Click tracking is wired at once, and its events queue until the analytics script lands.
 */
setupAnalytics();
trackClicks();

const EARLY = ['pointerdown', 'keydown', 'focusin', 'click'] as const;
let started = false;
// A button clicked before React arrived: clicked again once the islands are hydrating, so the
// visitor's first tap is not lost. (Links work without JavaScript.)
let pending: HTMLElement | null = null;

function onEarly(e: Event) {
  if (e.type === 'click') {
    pending = (e.target as Element | null)?.closest<HTMLElement>('[data-island] button') ?? pending;
  }
  boot();
}

function boot() {
  if (started) return;
  started = true;
  cancelWait();
  void import('./boot').then(() => {
    for (const type of EARLY) document.removeEventListener(type, onEarly, true);
    pending?.click();
    loadAnalytics();
  });
}

for (const type of EARLY) document.addEventListener(type, onEarly, true);
const cancelWait = afterFirstPaint(boot, 1000);
