// The dumplings come alive: each <img> becomes its inline SVG, so the eyes and body can move, and each one blinks,
// squishes and hops on its own random clock, as in the app (moves copied from app.css, "Dumplings"). A tap squishes.
// With reduced motion, or if a drawing can't be fetched, the plain image stays.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const imgs = [...document.querySelectorAll('img[src*="assets/dumplings/"]')];
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  let n = 0;

  function play(el, move) {
    if (el.dataset.move) return;
    el.dataset.move = move;
    el.classList.add("dq-" + move);
    const done = () => { el.classList.remove("dq-" + move); delete el.dataset.move; };
    // The body's animation is the longest one in every move, so its end is the move's end.
    el.querySelector(move === "blink" ? ".eyes" : ".bod").addEventListener("animationend", done, { once: true });
  }

  // Blinks come often; a squish or a hop now and then. Off screen, nothing plays.
  function live(el) {
    let seen = false;
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(el);
    const blink = () => { if (seen) play(el, "blink"); setTimeout(blink, rand(2500, 6000)); };
    const move = () => { if (seen) play(el, Math.random() < 0.5 ? "squish" : "hop"); setTimeout(move, rand(4000, 10000)); };
    setTimeout(blink, rand(500, 3000));
    setTimeout(move, rand(1500, 7000));
    el.addEventListener("pointerdown", () => play(el, "squish"));
  }

  const files = {};
  for (const img of imgs) {
    const src = img.getAttribute("src");
    (files[src] ??= fetch(src).then(r => (r.ok ? r.text() : Promise.reject())))
      .then(text => {
        const el = document.createElement("span");
        el.className = `${img.className} dq`;
        el.setAttribute("role", "img");
        el.setAttribute("aria-label", img.alt);
        // Every drawing uses the same gradient ids, so each copy gets its own.
        el.innerHTML = text.replaceAll("_R_0_", `dq${n++}`);
        el.firstElementChild.setAttribute("aria-hidden", "true");
        img.replaceWith(el);
        live(el);
      })
      .catch(() => {});
  }
})();
