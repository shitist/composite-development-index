// Motion: figures count up, bars grow from zero, blocks fade up.
// Everything is skipped when the reader asks for reduced motion.

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function countUp(element, delay) {
  const target = Number(element.dataset.countup);
  if (!Number.isFinite(target)) return;
  const final = target.toFixed(2);
  if (prefersReducedMotion()) {
    element.textContent = final;
    return;
  }
  const duration = 700;
  const start = performance.now() + delay;
  const step = (now) => {
    if (now < start) {
      requestAnimationFrame(step);
      return;
    }
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - progress) ** 3;
    element.textContent = (target * eased).toFixed(2);
    if (progress < 1) requestAnimationFrame(step);
    else element.textContent = final;
  };
  element.textContent = (0).toFixed(2);
  requestAnimationFrame(step);
}

/**
 * Call right after a view is written into `root`. The `is-entering` class holds
 * the start state; removing it on the next frame lets the CSS transitions run.
 */
export function playMotion(root) {
  if (!root) return;
  root.querySelectorAll("[data-countup]").forEach((element, index) => countUp(element, index * 90));

  if (prefersReducedMotion()) {
    root.classList.remove("is-entering");
    return;
  }
  root.classList.add("is-entering");
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-entering")));
}
