/**
 * Scroll reveal: an element below the fold fades and rises into place the
 * first time it scrolls into view. Elements already on screen when the page
 * loads are left alone, so nothing flashes. Without IntersectionObserver,
 * or with reduced motion, it does nothing.
 *
 * Usage: `<section use:reveal>` or `<li use:reveal={{ delay: 80 }}>`.
 */
export interface RevealOptions {
  /** Delay in milliseconds before the element animates in. */
  delay?: number;
}

export function reveal(node: HTMLElement, options: RevealOptions = {}) {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return {};

  const rect = node.getBoundingClientRect();
  if (rect.top < window.innerHeight) return {};

  node.dataset.reveal = 'hidden';
  if (options.delay) node.style.setProperty('--hf-reveal-delay', `${options.delay}ms`);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        node.dataset.reveal = 'shown';
        observer.disconnect();
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }
  );
  observer.observe(node);

  return {
    destroy() {
      observer.disconnect();
    }
  };
}
