"use client";

/**
 * Add-to-cart flourish: clones the product visual and flies it into the cart
 * icon (#cart-target) with the Web Animations API. Respects reduced motion.
 */
export function flyToCart(fromEl: HTMLElement | null): void {
  if (!fromEl) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = document.getElementById("cart-target");
  if (!target) return;

  const from = fromEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  const clone = fromEl.cloneNode(true) as HTMLElement;
  Object.assign(clone.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    zIndex: "100",
    pointerEvents: "none",
    borderRadius: "9999px",
    overflow: "hidden",
  });
  document.body.appendChild(clone);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  const anim = clone.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy - 60}px) scale(0.45)`, opacity: 0.9, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.4 },
    ],
    { duration: 650, easing: "cubic-bezier(0.45, 0.05, 0.55, 0.95)" }
  );
  anim.onfinish = () => clone.remove();
}
