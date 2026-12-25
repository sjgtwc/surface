const interactive = "[data-island],form,input,select,textarea,button";
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const timing = (host: HTMLElement) => {
  const style = getComputedStyle(host);
  const scale = Math.max(0, Number(style.getPropertyValue("--motion-scale")));
  const { duration, stagger, easing } = host.dataset;
  const speed = style.getPropertyValue("--motion-" + host.dataset.speed).trim();
  const ms = Number(duration) >= 0 ? Number(duration) : parseFloat(speed) * (speed.endsWith("ms") ? 1 : 1000);
  return {
    duration: ms * scale,
    stagger: Math.max(0, Number(stagger)) * scale,
    easing: easing === "theme" ? style.getPropertyValue("--motion-ease").trim() : easing,
    distance: style.getPropertyValue("--motion-distance"),
  };
};

const departing = (row: HTMLElement, box: DOMRect) => {
  const copy = row.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.removeAttribute("id");
  copy.removeAttribute("data-key");
  for (const el of copy.querySelectorAll("[id]")) el.removeAttribute("id");
  Object.assign(copy.style, {
    position: "fixed", margin: "0", left: box.left + "px", top: box.top + "px",
    width: box.width + "px", height: box.height + "px", pointerEvents: "none",
  });
  document.body.append(copy);
  return copy;
};

const island = (name: string, start: (host: HTMLElement, signal: AbortSignal) => void) =>
  customElements.define(
    name,
    class extends HTMLElement {
      #life?: AbortController;
      connectedCallback() {
        this.#life = new AbortController();
        start(this, this.#life.signal);
      }
      connectedMoveCallback() {}
      disconnectedCallback() {
        this.#life?.abort();
      }
    },
  );

island("motion-list", (host, signal) => {
  if (!Element.prototype.animate) return;
  const moving = new Map<Animation, HTMLElement | undefined>();
  const stop = () => {
    for (const [animation, copy] of moving) {
      animation.cancel();
      copy?.remove();
    }
    moving.clear();
  };
  const rows = () => [...host.querySelectorAll<HTMLElement>(":scope > [data-key]")];
  const measure = (list: HTMLElement[]) => new Map(list.map((el) => [el, el.getBoundingClientRect()]));
  const play = (before: Map<HTMLElement, DOMRect>) => {
    if (calm.matches) return;
    const { duration, stagger, easing, distance } = timing(host);
    if (!duration) return;
    const animate = (el: HTMLElement, frames: PropertyIndexedKeyframes, delay = 0, copy?: HTMLElement) => {
      const animation = el.animate(frames, { duration, delay, easing, fill: "backwards" });
      moving.set(animation, copy);
      animation.onfinish = () => {
        copy?.remove();
        moving.delete(animation);
      };
    };
    const list = rows();
    const after = before.size ? measure(list) : undefined;
    let delay = 0;
    for (const el of list) {
      const to = after?.get(el);
      const from = before.get(el);
      if (from && to) {
        const x = from.left - to.left;
        const y = from.top - to.top;
        if (x || y) animate(el, { translate: [`${x}px ${y}px`, "0 0"] });
      } else if (host.dataset.enter !== "none") {
        const frames: PropertyIndexedKeyframes = { opacity: [0, 1] };
        if (host.dataset.enter === "rise") frames.translate = [`0 ${distance}`, "0 0"];
        animate(el, frames, delay);
        delay += stagger;
      }
    }
    if (host.dataset.exit === "fade") {
      for (const [el, box] of before) {
        if (el.isConnected || el.matches(interactive) || el.querySelector(interactive)) continue;
        const copy = departing(el, box);
        animate(copy, { opacity: [1, 0] }, 0, copy);
      }
    }
  };
  let before: Map<HTMLElement, DOMRect> | undefined;
  document.addEventListener("surface:showing", (event) => {
    if (calm.matches) return;
    const parts = (event as CustomEvent<DocumentFragment>).detail.children as HTMLCollectionOf<HTMLTemplateElement>;
    const related = (id?: string) => {
      const el = id && document.getElementById(id);
      return el && (el.contains(host) || host.contains(el));
    };
    if (![...parts].some(({ dataset: d }) => related(d.region || d.gone || d.into || d.words) || related(d.move))) return;
    before = measure(rows());
    stop();
  }, { signal });
  document.addEventListener("surface:shown", () => {
    if (before) play(before);
    before = undefined;
  }, { signal });
  calm.addEventListener("change", stop, { signal });
  signal.addEventListener("abort", stop);
  play(new Map());
});
