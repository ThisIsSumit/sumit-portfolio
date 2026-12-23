/**
 * Calls `found` with the element once it is in the document: right away, or when it is added
 * (the sections after the hero mount from a lazily loaded chunk). Returns a cancel function.
 */
export function whenElement(id: string, found: (el: HTMLElement) => void): () => void {
  const now = document.getElementById(id);
  if (now) {
    found(now);
    return () => {};
  }
  const observer = new MutationObserver(() => {
    const el = document.getElementById(id);
    if (!el) return;
    observer.disconnect();
    found(el);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
