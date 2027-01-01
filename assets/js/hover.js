/* Mouse-local mesh, triangulated by the vendored Delaunator 5.1.0 (ISC).
   Only a small patch around the pointer is sampled and rendered. */
(function () {
  "use strict";
  const enabled = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const inputs = "input, textarea, select, [contenteditable], [role=textbox]";
  const radius = 150, step = 46;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || !window.Delaunator) return;
  canvas.className = "signal-mesh";
  canvas.setAttribute("aria-hidden", "true");
  const scans = new Set();
  let x, y, bright, strength, frame = 0, lastMove = 0;

  function night(target) {
    return document.documentElement.classList.contains("dark") ||
      !!target.closest(".hero, body[data-page=home] .site-header:not(.is-scrolled)");
  }

  // Stable coordinates keep the nodes in place as the pointer sweeps past them.
  function noise(i, j) {
    const n = Math.sin(i * 43.82 + j * 79.11) * 43758.5453;
    return n - Math.floor(n);
  }

  function nodes(time) {
    const points = [[0, 0, 1, 0]];
    const col = Math.floor(x / step), row = Math.floor(y / step);
    for (let i = col - 4; i <= col + 4; i++) {
      for (let j = row - 4; j <= row + 4; j++) {
        const seed = noise(i, j);
        const phase = time / 1300 + seed * 12;
        const dx = (i + seed * .7) * step - x + Math.sin(phase) * 3;
        const dy = (j + noise(j + 41, i) * .7) * step - y + Math.cos(phase) * 3;
        const dist = Math.hypot(dx, dy);
        if (dist > radius || dist < 10) continue;
        const power = Math.pow(1 - dist / radius, 1.3);
        points.push([dx, dy, power, seed]);
      }
    }
    return points;
  }

  function line(a, b, opacity, width) {
    ctx.globalAlpha = opacity;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  function dot(x, y, size, opacity) {
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw(now) {
    frame = 0;
    const fade = Math.min(1, (1050 - (now - lastMove)) / 500);
    if (fade <= 0) return stop();
    canvas.style.transform = "translate3d(" + (x - radius) + "px," + (y - radius) + "px,0)";
    canvas.style.opacity = fade * strength;
    ctx.clearRect(-radius, -radius, radius * 2, radius * 2);
    const pts = nodes(now);
    const { triangles, halfedges } = Delaunator.from(pts);
    const ink = bright ? "#ff7794" : "#a31f34";
    const core = bright ? "#ffe1e4" : "#921831";
    ctx.strokeStyle = ink;
    ctx.fillStyle = core;
    for (let e = 0; e < triangles.length; e++) {
      // Each internal edge is shared by two triangles. Paint it just once.
      if (halfedges[e] > e) continue;
      const a = pts[triangles[e]];
      const b = pts[triangles[e % 3 === 2 ? e - 2 : e + 1]];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const length = Math.hypot(dx, dy);
      if (length > 82) continue;
      const signal = Math.sqrt(a[2] * b[2]) * (1 - length / 145);
      line(a, b, signal * .95, .92);
      if (a === pts[0] || b === pts[0]) {
        const start = a === pts[0] ? a : b;
        const end = a === pts[0] ? b : a;
        const p = (now / 790 + end[3]) % 1;
        dot(start[0] + end[0] * p, start[1] + end[1] * p, 1.1, signal * Math.sin(p * Math.PI));
      }
    }
    for (const [px, py, power, seed] of pts) {
      ctx.fillStyle = ink;
      dot(px, py, 5.5, power * .19);
      dot(px, py, 2.25, power * .95);
      ctx.fillStyle = core;
      dot(px, py, 1.15, Math.min(1, power * 2));
      if (seed > .81 && power > .14) {
        ctx.globalAlpha = power * .72;
        ctx.strokeRect(px - 5, py - 5, 10, 10);
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.remove();
  }

  function move(e) {
    if (e.pointerType !== "mouse" || e.buttons || e.target.closest(inputs + ", pre, code, .prose")) {
      stop();
      return;
    }
    x = e.clientX;
    y = e.clientY;
    lastMove = performance.now();
    bright = night(e.target);
    strength = e.target.closest(".hero, .site-header") ? 1 : .64;
    if (!canvas.isConnected) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(2 * radius * ratio);
      canvas.style.width = canvas.style.height = radius * 2 + "px";
      ctx.setTransform(ratio, 0, 0, ratio, canvas.width / 2, canvas.height / 2);
      document.body.appendChild(canvas);
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function pulse(e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(inputs)) return;
    const scan = document.createElement("div");
    scan.className = "signal-pulse" + (night(e.target) ? " is-bright" : "");
    scan.setAttribute("aria-hidden", "true");
    scan.style.left = e.clientX + "px";
    scan.style.top = e.clientY + "px";
    if (scans.size >= 4) removeScan(scans.values().next().value);
    document.body.appendChild(scan);
    scans.add(scan);
    setTimeout(() => removeScan(scan), 660);
  }

  function removeScan(scan) {
    scans.delete(scan);
    scan.remove();
  }

  function reset() {
    stop();
    scans.forEach(removeScan);
  }

  function sync() {
    reset();
    const listen = enabled.matches && !document.hidden ? "addEventListener" : "removeEventListener";
    document[listen]("pointermove", move, { capture: true, passive: true });
    document[listen]("pointerdown", pulse, { capture: true, passive: true });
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
