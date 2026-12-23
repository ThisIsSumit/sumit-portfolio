/**
 * Calls `cb` once the browser has reported its first contentful paint (or after `fallbackMs`,
 * where paint timing is unsupported or slow). Returns a cancel function.
 */
export function afterFirstPaint(cb: () => void, fallbackMs = 1500): () => void {
  let done = false;
  let observer: PerformanceObserver | undefined;
  const timer = window.setTimeout(() => finish(), fallbackMs);

  function stop() {
    done = true;
    observer?.disconnect();
    window.clearTimeout(timer);
  }
  function finish() {
    if (done) return;
    stop();
    cb();
  }

  if (PerformanceObserver.supportedEntryTypes?.includes('paint')) {
    observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName('first-contentful-paint').length) finish();
    });
    observer.observe({ type: 'paint', buffered: true });
  }
  return stop;
}
