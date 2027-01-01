/* cursor-effects 1.1.2 (MIT) + canvas-confetti 1.9.4 (ISC).
   Both browser distributions and licenses are stored in ./vendor. */
(function () {
  "use strict";

  const enabled = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const fields = "input, textarea, select, [contenteditable], [role=textbox]";
  const palette = ["#52e1ff", "#638aff", "#b567ff", "#ff509b", "#ff925b"];
  let trail, ribbon, fire, fadeTimer, stopTimer;

  function stop() {
    clearTimeout(fadeTimer);
    clearTimeout(stopTimer);
    if (trail) trail.destroy();
    trail = ribbon = null;
  }

  function move(e) {
    if (e.pointerType !== "mouse" || e.buttons || e.target.closest(fields + ", pre, code, .prose")) {
      stop();
      return;
    }
    if (!window.cursoreffects) return;
    if (!trail) {
      // Start during capture, before the library receives the move on body.
      trail = window.cursoreffects.rainbowCursor({
        length: 22, size: 2.1, colors: palette, zIndex: "175"
      });
      ribbon = document.body.lastElementChild;
      if (!(ribbon instanceof HTMLCanvasElement)) return stop();
      ribbon.setAttribute("aria-hidden", "true");
      ribbon.classList.add("pointer-ribbon");
    }
    ribbon.style.setProperty("--tip", e.clientX + "px " + e.clientY + "px");
    ribbon.classList.remove("is-fading");
    clearTimeout(fadeTimer);
    clearTimeout(stopTimer);
    fadeTimer = setTimeout(() => ribbon.classList.add("is-fading"), 95);
    // Release the library's animation loop once its last frame has faded.
    stopTimer = setTimeout(stop, 360);
  }

  function burst(e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(fields)) return;
    stop();
    if (!window.confetti) return;
    // Start on press so ordinary links can navigate immediately.
    if (!fire) fire = window.confetti.create(null, { resize: true, useWorker: false });
    const viewport = document.documentElement;
    const origin = { x: e.clientX / viewport.clientWidth, y: e.clientY / viewport.clientHeight };
    const options = {
      origin, colors: palette.concat("#ffca52"), spread: 360, zIndex: 176,
      decay: 0.9, gravity: 0.34, ticks: 40, flat: true
    };
    fire({ ...options, particleCount: 16, shapes: ["circle", "square"], startVelocity: 12, scalar: 0.54 });
    fire({ ...options, particleCount: 8, shapes: ["star"], startVelocity: 8, scalar: 0.72 });
  }

  function reset() {
    stop();
    if (fire) fire.reset();
    fire = null;
  }

  function sync() {
    reset();
    const listen = enabled.matches && !document.hidden ? "addEventListener" : "removeEventListener";
    document[listen]("pointermove", move, { capture: true, passive: true });
    document[listen]("pointerdown", burst, { capture: true, passive: true });
  }

  document.addEventListener("pointerleave", stop);
  document.addEventListener("scroll", stop, { capture: true, passive: true });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("blur", reset);
  window.addEventListener("pagehide", reset);
  window.addEventListener("pageshow", sync);
  enabled.addEventListener("change", sync);
  sync();
})();
