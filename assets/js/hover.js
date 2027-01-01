/* A native pointer, with a registration mark for small interactive targets. */
(function () {
  "use strict";

  var motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  var cards = ".post-card, .profile-card, .side-links, .category-card, .focus-card, .article-nav__item, .related-card, [data-hover-card]";
  var mark = document.createElement("div");
  var light = document.createElement("div");
  mark.className = "hover-mark";
  light.className = "hover-light";
  mark.setAttribute("aria-hidden", "true");
  light.setAttribute("aria-hidden", "true");
  var frame = 0, x, y, target;

  // Sample at most once per frame and stop rendering as soon as the glow fades.
  var canvas = document.createElement("canvas");
  canvas.className = "hover-trail";
  canvas.setAttribute("aria-hidden", "true");
  var ctx, points = [], sparks = [], trailFrame = 0, lastSample = 0;
  var dark = false;
  function stopTrail() {
    cancelAnimationFrame(trailFrame);
    trailFrame = lastSample = 0;
    points.length = sparks.length = 0;
    canvas.remove();
  }

  function sample(t) {
    if (!canvas.isConnected) {
      var ratio = Math.min(devicePixelRatio || 1, 1.5, 2300 / Math.max(innerWidth, innerHeight));
      canvas.width = Math.round(innerWidth * ratio);
      canvas.height = Math.round(innerHeight * ratio);
      ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      document.body.appendChild(canvas);
    }
    var prev = points[points.length - 1];
    var distance = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
    if (distance > 210 || t - lastSample > 100) points.length = 0;
    if (!points.length || distance >= 2) {
      if (points.length && distance > 4 && sparks.length < 24) {
        sparks.push({ x: x, y: y, t: t, dx: Math.random() * 38 - 19,
          dy: Math.random() * 35 - 17, r: 1.3 + Math.random() * 3.5 });
      }
      points.push({x: x, y: y, t: t});
      lastSample = t;
    }
    if (!trailFrame) trailFrame = requestAnimationFrame(drawTrail);
  }

  function drawTrail(t) {
    trailFrame = 0;
    ctx.clearRect(0, 0, innerWidth + 1, innerHeight + 1);
    while (points.length && t - points[0].t > 185) points.shift();
    while (sparks.length && t - sparks[0].t > 430) sparks.shift();
    if (!points.length && !sparks.length) {
      canvas.remove();
      return;
    }
    var hot = dark ? "#ff527d" : "#c6144d";
    var cold = dark ? "#ffdfaf" : "#e04829";
    ctx.lineCap = "round";
    for (var i = 1; i < points.length; i++) {
      var a = points[i-1], b = points[i];
      var f = 1 - (t - a.t) / 185;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = hot;
      ctx.globalAlpha = .13 * f;
      ctx.lineWidth = 11 * f + .1;
      ctx.stroke();
      ctx.globalAlpha = .83 * f;
      ctx.lineWidth = 3.4 * f + .1;
      ctx.stroke();
      ctx.strokeStyle = dark ? "#fff1e3" : "#ffabb2";
      ctx.lineWidth = 1.25 * f + .1;
      ctx.stroke();
    }
    for (var j = 0; j < sparks.length; j++) {
      var p = sparks[j], age = (t - p.t) / 430;
      var r = p.r * (1 - age);
      ctx.save();
      ctx.translate(p.x + p.dx * age, p.y + p.dy * age + age * age * 14);
      ctx.rotate(age * 1.7);
      ctx.fillStyle = p.r > 3.5 ? cold : hot;
      ctx.globalAlpha = 1 - age;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.6);
      ctx.lineTo(r * .28, -r * .28);
      ctx.lineTo(r, 0);
      ctx.lineTo(r * .28, r * .28);
      ctx.lineTo(0, r * 1.6);
      ctx.lineTo(-r * .28, r * .28);
      ctx.lineTo(-r, 0);
      ctx.lineTo(-r * .28, -r * .28);
      ctx.fill();
      ctx.restore();
    }
    trailFrame = requestAnimationFrame(drawTrail);
  }


  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    target = null;
    stopTrail();
    mark.remove();
    light.remove();
  }

  function paint(t) {
    frame = 0;
    if (!target.isConnected) return clear();
    var inSky = !!target.closest(".hero");
    mark.classList.toggle("on-night", inSky || !!target.closest("body[data-page=home] .site-header:not(.is-scrolled)"));

    var control = target.closest("a[href], button:enabled, summary, [role=button]");
    if (!control && target.closest(".prose, .article, pre, code, input, textarea, select, [contenteditable], button:disabled")) {
      return clear();
    }

    dark = mark.classList.contains("on-night") || document.documentElement.classList.contains("dark");
    sample(t);
    var card = target.closest(cards);
    var bounds = card && card.getBoundingClientRect();
    var box = control && control.getBoundingClientRect();
    var lock = box && box.width > 0 && box.width <= 350 && box.height <= 78;
    var cx = lock ? box.left + box.width / 2 : x;
    var cy = lock ? box.top + box.height / 2 : y;

    mark.classList.toggle("is-locked", !!lock);
    mark.style.width = (lock ? box.width + 10 : 27) + "px";
    mark.style.height = (lock ? box.height + 8 : 27) + "px";
    mark.style.transform = "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
    if (!mark.isConnected) document.body.appendChild(mark);

    if (card) {
      light.style.setProperty("--light-x", (x - bounds.left) + "px");
      light.style.setProperty("--light-y", (y - bounds.top) + "px");
      if (light.parentNode !== card) card.appendChild(light);
    } else {
      light.remove();
    }
  }

  function move(event) {
    if (event.pointerType !== "mouse" || event.buttons) return clear();
    x = event.clientX;
    y = event.clientY;
    target = event.target;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function sync() {
    clear();
    if (motion.matches && !document.hidden) {
      document.addEventListener("pointermove", move, { passive: true });
    } else {
      document.removeEventListener("pointermove", move);
    }
  }

  window.addEventListener("resize", clear);
  window.addEventListener("blur", clear);
  window.addEventListener("pagehide", clear);
  document.addEventListener("scroll", clear, { capture: true, passive: true });
  document.addEventListener("keydown", clear);
  document.addEventListener("pointerdown", clear);
  document.addEventListener("pointerleave", clear);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  window.addEventListener("pageshow", sync);
  sync();
})();
