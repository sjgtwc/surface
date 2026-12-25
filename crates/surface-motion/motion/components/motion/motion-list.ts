import { island } from "@surface/island";

const calm = matchMedia("(prefers-reduced-motion: reduce)");

island("motion-list", (host, _parts, signal) => {
  if (!Element.prototype.animate) return;
  const moving = new Map<Element, Animation>();
  const stop = () => {
    for (const animation of moving.values()) animation.cancel();
    moving.clear();
  };
  const measure = () => new Map([...host.querySelectorAll(":scope > [data-key]")].map((el) => [el, el.getBoundingClientRect()]));
  let before: Map<Element, DOMRect> | undefined;
  document.addEventListener("surface:showing", () => {
    if (!calm.matches) before = measure();
    stop();
  }, { signal });
  document.addEventListener("surface:shown", () => {
    if (!before) return;
    const after = measure();
    for (const [el, from] of before) {
      const to = after.get(el);
      if (!to) continue;
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (!x && !y) continue;
      const animation = el.animate({ transform: [`translate(${x}px, ${y}px)`, "none"] }, {
        duration: 220, easing: "cubic-bezier(.2,.8,.2,1)",
      });
      moving.set(el, animation);
      animation.onfinish = () => {
        if (moving.get(el) === animation) moving.delete(el);
      };
    }
    before = undefined;
  }, { signal });
  calm.addEventListener("change", stop, { signal });
  signal.addEventListener("abort", stop);
}, "server");
