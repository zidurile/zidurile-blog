/* =========================================================
   zidurile — 站点脚本
   负责：顶部导航、主题、搜索、预加载、打字机、各页面渲染
   ========================================================= */
(function () {
  "use strict";

  var SITE = window.SITE || {};
  var POSTS = (window.POSTS || []).slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  var THEME_KEY = "zidurile-theme";
  var body = document.body;
  var page = body ? body.dataset.page : "";

  /* ---------------- 基础工具 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function encodeSlug(slug) { return encodeURIComponent(slug); }
  function articleHref(post) { return "article.html?slug=" + encodeSlug(post.slug); }

  /* ---------------- 加密文章（密码解锁） ---------------- */
  function b64ToBytes(b64) {
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function deriveLockKey(password, enc) {
    var subtle = window.crypto && window.crypto.subtle;
    if (!subtle) return Promise.reject(new Error("crypto-unavailable"));
    return subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"])
      .then(function (baseKey) {
        return subtle.deriveKey(
          { name: "PBKDF2", salt: b64ToBytes(enc.salt), iterations: enc.iter, hash: "SHA-256" },
          baseKey,
          { name: "AES-GCM", length: 256 },
          false,
          ["decrypt"]
        );
      });
  }

  function decryptLockedPost(enc, key) {
    return window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ToBytes(enc.iv) },
      key,
      b64ToBytes(enc.data)
    ).then(function (buf) { return new TextDecoder().decode(buf); });
  }

  function decryptLockedImages(root, key) {
    $$("img[data-enc-src]", root).forEach(function (img) {
      var src = img.getAttribute("data-enc-src");
      var iv = img.getAttribute("data-enc-iv");
      if (!src || !iv) return;
      img.style.opacity = "0";
      fetch(src, { cache: "no-store" })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.arrayBuffer();
        })
        .then(function (buf) {
          return window.crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToBytes(iv) }, key, new Uint8Array(buf));
        })
        .then(function (plain) {
          var blob = new Blob([plain], { type: "image/jpeg" });
          img.src = URL.createObjectURL(blob);
          img.removeAttribute("data-enc-src");
          img.removeAttribute("data-enc-iv");
          img.style.opacity = "1";
        })
        .catch(function () {
          img.style.opacity = "0.45";
          img.alt = "图片解密失败";
        });
    });
  }

  function stripHtml(html) {
    var div = document.createElement("div");
    div.innerHTML = html || "";
    return (div.textContent || "").replace(/\s+/g, " ").trim();
  }

  function readingTime(html) {
    var text = stripHtml(html);
    var cjk = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    var words = (text.replace(/[\u4e00-\u9fa5]/g, " ").match(/[A-Za-z0-9_]+/g) || []).length;
    var minutes = Math.ceil(cjk / 400 + words / 220);
    return Math.max(1, minutes);
  }

  function dateLong(dateStr) {
    var d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
  }
  function dateShort(dateStr) {
    return String(dateStr || "").slice(0, 10);
  }
  function monthDay(dateStr) {
    return String(dateStr || "").slice(5, 10);
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function unique(arr) {
    var seen = {};
    return arr.filter(function (v) {
      if (seen[v]) return false;
      seen[v] = true;
      return true;
    });
  }

  function tagCounts() {
    var counts = {};
    POSTS.forEach(function (p) {
      (p.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });
    return Object.keys(counts).map(function (name) {
      return { name: name, count: counts[name] };
    }).sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); });
  }

  function categoryCounts() {
    var counts = {};
    POSTS.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    return Object.keys(counts).map(function (name) {
      return { name: name, count: counts[name] };
    }).sort(function (a, b) { return b.count - a.count; });
  }

  function tagHref(name) { return "tags.html?tag=" + encodeURIComponent(name); }
  function catHref(name) { return "categories.html?cat=" + encodeURIComponent(name); }

  /* ---------------- 图标 ---------------- */
  var ICON_PATHS = {
    home: '<path d="M3 10.7 12 3l9 7.7"/><path d="M5.5 9.6V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.6"/><path d="M9.5 21v-6h5v6"/>',
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    tag: '<path d="M20.6 13.4 11 22l-8.3-8.3A2 2 0 0 1 2 12.3V4a2 2 0 0 1 2-2h8.3a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.2h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-6.4 8-6.4s8 2.2 8 6.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    arrowDown: '<path d="M12 4v15"/><path d="m6 13 6 6 6-6"/>',
    arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M20 12H5"/><path d="m11 18-6-6 6-6"/>',
    arrowUp: '<path d="M12 20V5"/><path d="m6 11 6-6 6 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    rss: '<path d="M4.5 11a8.5 8.5 0 0 1 8.5 8.5"/><path d="M4.5 4.5A15 15 0 0 1 19.5 19.5"/><circle cx="5.2" cy="18.8" r="1.3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10.5h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.2 2"/>',
    eye: '<path d="M2.5 12S5.9 5.5 12 5.5 21.5 12 21.5 12 18.1 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.5A1.5 1.5 0 0 0 13.5 4H5a1 1 0 0 0-1 1v8.5A1.5 1.5 0 0 0 5.5 15"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7L11.5 6.3"/><path d="M14 10.5a4 4 0 0 0-5.7 0L5.5 13.3a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 6.6 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
    shield: '<path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6Z"/><path d="m9 12 2 2 4-4.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    fingerprint: '<path d="M12 3a9 9 0 0 0-9 9c0 2 .4 3.4 1 5"/><path d="M12 7a5 5 0 0 0-5 5c0 3 .6 5 1.4 7"/><path d="M12 11a1.5 1.5 0 0 0-1.5 1.5c0 4 .8 6 1.5 8"/><path d="M12 3a9 9 0 0 1 9 9c0 2-.3 3.6-.8 5"/><path d="M12 7a5 5 0 0 1 5 5c0 2.4-.4 4.4-1 6.4"/><path d="M12 11a1.5 1.5 0 0 1 1.5 1.5c0 3-.4 5.2-1 7.5"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5V12c0 1.7 3.6 3 8 3s8-1.3 8-3V5.5"/><path d="M4 12v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V12"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 18.5V5.5"/><path d="M8 7h8"/>',
    hash: '<path d="M9 3 7 21M17 3l-2 18M4 8h17M3 16h17"/>',
    send: '<path d="m21 3-9.5 18-2.3-7.2L3 11.5 21 3Z"/><path d="m9.2 13.8 4.3-4.3"/>',
    music: '<path d="M9 17.5V6l10-2v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
    play: '<path fill="currentColor" stroke="none" d="M8 5.2v13.6L19 12Z"/>',
    pause: '<rect x="7" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.2" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none"/>',
    prev: '<path fill="currentColor" stroke="none" d="M7 5h3v14H7z"/><path fill="currentColor" stroke="none" d="M18 5v14L9.5 12Z"/>',
    next: '<path fill="currentColor" stroke="none" d="M14 5h3v14h-3z"/><path fill="currentColor" stroke="none" d="M6 5v14l8.5-7Z"/>',
    volume: '<path d="M11 5 6.5 9H3v6h3.5L11 19Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8 8 0 0 1 0 12"/>',
    volumeMute: '<path d="M11 5 6.5 9H3v6h3.5L11 19Z"/><path d="m15.5 9 5 6M20.5 9l-5 6"/>'
  };

  function icon(name, cls) {
    var p = ICON_PATHS[name] || ICON_PATHS.link;
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + "</svg>";
  }

  function brandIcon(name, cls) {
    var paths = {
      github: '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.09 2.94.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85l-.01 2.75c0 .26.18.58.69.48A10 10 0 0 0 12 2Z"/>',
      rss: '<circle cx="5.5" cy="18.5" r="1.6" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="M4 4h2.2A13.8 13.8 0 0 1 20 17.8V20A16 16 0 0 0 4 4Zm0 6.2h2.2A7.6 7.6 0 0 1 13.8 18V20A9.8 9.8 0 0 0 4 10.2Z"/>'
    };
    if (name === "mail") return icon("mail", cls);
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || paths.rss) + "</svg>";
  }

  /* ---------------- 主题 ---------------- */
  function initTheme() {
    var btns = $$("[data-theme-toggle]");
    if (!btns.length) return;
    btns.forEach(function (btn) {
      syncThemeButton(btn);
      btn.addEventListener("click", function () {
        var isDark = document.documentElement.classList.contains("dark");
        setTheme(!isDark);
        btns.forEach(syncThemeButton);
      });
    });
  }
  function setTheme(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    try { localStorage.setItem(THEME_KEY, isDark ? "dark" : "light"); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#141519" : "#a31f34");
  }
  function syncThemeButton(btn) {
    var isDark = document.documentElement.classList.contains("dark");
    var holder = btn.querySelector("[data-theme-icon]") || btn;
    holder.innerHTML = isDark ? icon("sun") : icon("moon");
    btn.setAttribute("aria-label", isDark ? "切换到浅色模式" : "切换到深色模式");
    btn.setAttribute("title", isDark ? "浅色模式" : "深色模式");
  }

  /* ---------------- 顶部导航 ---------------- */
  var NAV_ITEMS = [
    { id: "home", label: "首页", href: "index.html", icon: "home" },
    { id: "archives", label: "归档", href: "archives.html", icon: "archive" },
    { id: "tags", label: "标签", href: "tags.html", icon: "tag" },
    { id: "categories", label: "分类", href: "categories.html", icon: "folder" },
    { id: "about", label: "关于", href: "about.html", icon: "user" }
  ];

  function renderHeader() {
    var mount = $("#site-header");
    if (!mount) return;
    var active = page === "article" ? "" : page;
    var links = NAV_ITEMS.map(function (item) {
      var isActive = item.id === active ? " is-active" : "";
      return '<li><a class="nav-link' + isActive + '" href="' + item.href + '">' + icon(item.icon) + "<span>" + item.label + "</span></a></li>";
    }).join("");

    mount.className = "site-header";
    mount.innerHTML =
      '<div class="container"><nav class="nav" aria-label="主导航">' +
        '<a class="brand" href="index.html" aria-label="zidurile 首页"><img class="brand__mark" src="assets/img/brand.png" alt="" width="30" height="30">zidurile<span class="brand__dot">.</span></a>' +
        '<div class="nav__right">' +
          '<ul class="nav-links">' + links + "</ul>" +
          '<button class="nav-icon" id="searchTrigger" data-search-trigger type="button" aria-label="搜索文章" title="搜索（/）">' + icon("search") + "</button>" +
          '<button class="nav-icon" id="themeToggle" data-theme-toggle type="button" aria-label="切换主题"></button>' +
          '<button class="nav-icon nav-toggle" id="navToggle" type="button" aria-label="打开菜单" aria-expanded="false">' + icon("menu") + "</button>" +
        "</div>" +
      "</nav></div>";
  }

  /* ---------------- 桌面端左侧竖排导航 ---------------- */
  function renderRail() {
    if ($("#site-rail")) return;
    var active = page === "article" ? "" : page;
    var rail = document.createElement("aside");
    rail.className = "site-rail";
    rail.id = "site-rail";
    rail.setAttribute("aria-label", "侧边导航");
    rail.innerHTML =
      '<a class="rail__brand" href="index.html" aria-label="zidurile 首页" title="zidurile"><img src="assets/img/brand.png" alt="" width="36" height="36"></a>' +
      '<nav class="rail__nav" aria-label="主导航">' +
        NAV_ITEMS.map(function (item) {
          var isActive = item.id === active ? " is-active" : "";
          return '<a class="rail__link' + isActive + '" href="' + item.href + '"' + (isActive ? ' aria-current="page"' : "") + ">" + icon(item.icon) + "<span>" + item.label + "</span></a>";
        }).join("") +
      "</nav>" +
      '<div class="rail__tools">' +
        '<button class="rail__link rail__tool" id="railSearch" data-search-trigger type="button" aria-label="搜索文章" title="搜索（/）">' + icon("search") + "<span>搜索</span></button>" +
        '<button class="rail__link rail__tool" id="railTheme" data-theme-toggle type="button" aria-label="切换主题"><span class="rail__icon" data-theme-icon></span><span>主题</span></button>' +
      "</div>";
    document.body.appendChild(rail);
  }

  /* ---------------- 移动端抽屉 ---------------- */
  function renderDrawer() {
    var drawer = document.createElement("div");
    drawer.className = "drawer";
    drawer.id = "navDrawer";
    drawer.innerHTML =
      '<div class="drawer__mask" data-close></div>' +
      '<aside class="drawer__panel" aria-label="移动端菜单">' +
        '<div class="drawer__head"><span class="drawer__title">导航</span>' +
          '<button class="nav-icon" type="button" data-close aria-label="关闭菜单">' + icon("close") + "</button></div>" +
        NAV_ITEMS.map(function (item) {
          var isActive = item.id === page ? " is-active" : "";
          return '<a class="drawer__link' + isActive + '" href="' + item.href + '">' + icon(item.icon) + "<span>" + item.label + "</span></a>";
        }).join("") +
        '<div class="drawer__stats">' +
          '<a class="drawer__stat" href="tags.html"><b>' + tagCounts().length + "</b><span>标签</span></a>" +
          '<a class="drawer__stat" href="categories.html"><b>' + categoryCounts().length + "</b><span>分类</span></a>" +
          '<a class="drawer__stat" href="archives.html"><b>' + POSTS.length + "</b><span>文章</span></a>" +
        "</div>" +
      "</aside>";
    document.body.appendChild(drawer);

    function open() {
      drawer.classList.add("is-open");
      document.body.style.overflow = "hidden";
      var t = $("#navToggle");
      if (t) t.setAttribute("aria-expanded", "true");
    }
    function close() {
      drawer.classList.remove("is-open");
      document.body.style.overflow = "";
      var t = $("#navToggle");
      if (t) t.setAttribute("aria-expanded", "false");
    }
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) close();
    });
    var toggle = $("#navToggle");
    if (toggle) toggle.addEventListener("click", open);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------------- 预加载 ---------------- */
  function initPreloader() {
    var el = $("#preloader");
    if (!el) return;
    var word = "zidurile.";
    var html = "";
    for (var i = 0; i < word.length; i++) {
      var ch = word[i];
      if (ch === ".") {
        html += '<span class="preloader__letter preloader__dot" style="animation-delay:' + (i * 55) + 'ms">.</span>';
      } else {
        html += '<span class="preloader__letter" style="animation-delay:' + (i * 55) + 'ms">' + ch + "</span>";
      }
    }
    el.innerHTML = '<div class="preloader__word" aria-hidden="true">' + html + "</div>" +
      '<span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">正在加载 zidurile 博客</span>';

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var delay = reduced ? 120 : 1050;
    function hide() {
      el.classList.add("is-hidden");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 500);
    }
    setTimeout(hide, delay);
    window.addEventListener("load", function () { setTimeout(hide, Math.max(200, delay - 500)); });
  }

  /* ---------------- 打字机 ---------------- */
  function initTyping() {
    var target = $("#typing");
    if (!target) return;
    var lines = (SITE.heroSubtitles && SITE.heroSubtitles.length) ? SITE.heroSubtitles : ["记录学习、复现与一点胡思乱想"];
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { target.textContent = lines[0]; return; }

    var lineIndex = 0, charIndex = 0, deleting = false;
    var TYPE = 78, DELETE = 36, HOLD = 1700, GAP = 420;

    function tick() {
      var line = lines[lineIndex];
      if (!deleting) {
        charIndex++;
        target.textContent = line.slice(0, charIndex);
        if (charIndex >= line.length) {
          deleting = true;
          setTimeout(tick, HOLD);
          return;
        }
        setTimeout(tick, TYPE);
      } else {
        charIndex--;
        target.textContent = line.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          lineIndex = (lineIndex + 1) % lines.length;
          setTimeout(tick, GAP);
          return;
        }
        setTimeout(tick, DELETE);
      }
    }
    setTimeout(tick, 500);
  }

  /* ---------------- 滚动相关 ---------------- */
  function initScroll() {
    var header = $("#site-header");
    var bar = $("#scrollBar");
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle("is-scrolled", y > 24);
      if (bar) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var pct = h > 0 ? Math.min(100, (y / h) * 100) : 0;
        bar.style.width = pct + "%";
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  function initBackToTop() {
    if ($("#backToTop")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "backToTop";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "回到顶部");
    btn.setAttribute("title", "回到顶部");
    btn.innerHTML = icon("arrowUp");
    document.body.appendChild(btn);

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      btn.classList.toggle("is-visible", y > 480);
    }
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      var brand = $(".brand");
      if (brand) brand.focus({ preventScroll: true });
    });
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- 页脚 ---------------- */
  function renderFooter() {
    var mount = $("#site-footer");
    if (!mount) return;
    var start = new Date(SITE.startDate || "2026-12-03T00:00:00").getTime();
    mount.className = "site-footer";
    mount.innerHTML =
      '<div class="container"><div class="footer-inner">' +
        "<div>" +
          '<div class="footer-brand"><img class="brand__mark" src="assets/img/brand.png" alt="" width="30" height="30">zidurile<span class="brand__dot">.</span></div>' +
          '<p class="footer-desc">' + esc(SITE.description || "") + "</p>" +
          '<div class="footer-runtime" aria-label="博客运行时长">博客已运行 <b id="rtDays">0</b> 天 <b id="rtHours">0</b> 小时 <b id="rtMinutes">0</b> 分 <b id="rtSeconds">0</b> 秒</div>' +
          '<div class="footer-visits" aria-label="访问统计">' +
            '<span id="visitSiteBox" style="display:none"><span class="footer-visits__item">总访问 <b id="visitSiteValue">0</b></span></span>' +
            '<span id="visitPageBox" style="display:none"><span class="footer-visits__item">本页 <b id="visitPageValue">0</b></span></span>' +
          "</div>" +
        "</div>" +
        '<div class="footer-col">' +
          '<div class="footer-col__title">站内</div>' +
          '<div class="footer-links footer-links--col">' +
            '<a href="index.html">' + icon("home") + "首页</a>" +
            '<a href="archives.html">' + icon("archive") + "归档</a>" +
            '<a href="tags.html">' + icon("tag") + "标签</a>" +
            '<a href="categories.html">' + icon("folder") + "分类</a>" +
            '<a href="about.html">' + icon("user") + "关于</a>" +
          "</div>" +
        "</div>" +
        '<div class="footer-col">' +
          '<div class="footer-col__title">联系</div>' +
          '<div class="footer-links footer-links--col">' +
            (SITE.social || []).map(function (s) {
              return '<a href="' + esc(s.url) + '"' + (s.url.indexOf("http") === 0 ? ' target="_blank" rel="noopener"' : "") + ">" + brandIcon(s.icon) + esc(s.label) + "</a>";
            }).join("") +
          "</div>" +
          '<div class="footer-col__title" style="margin-top:22px">标签</div>' +
          '<div class="footer-tags">' +
            tagCounts().slice(0, 8).map(function (t) {
              return '<a href="' + tagHref(t.name) + '">#' + esc(t.name) + "</a>";
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="footer-bottom">' +
        "<span>© " + new Date().getFullYear() + " zidurile · 用好奇心与耐心维护</span>" +
        "<span>Redefine 风格静态复刻</span>" +
      "</div></div>";

    function tick() {
      var diff = Math.max(0, Date.now() - start);
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var minutes = Math.floor((diff % 3600000) / 60000);
      var seconds = Math.floor((diff % 60000) / 1000);
      var d = $("#rtDays"), h = $("#rtHours"), m = $("#rtMinutes"), s = $("#rtSeconds");
      if (d) d.textContent = days;
      if (h) h.textContent = pad(hours);
      if (m) m.textContent = pad(minutes);
      if (s) s.textContent = pad(seconds);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- 访问统计（abacus 计数器，不加载任何第三方脚本） ---------------- */
  var VIEW_API = "https://abacus.jasoncameron.dev";
  var VIEW_NS = "zidurile-blog";

  var values = Object.create(null), watchers = Object.create(null);
  function read(store, key) {
    try { return window[store].getItem(key); } catch (_) { return null; }
  }
  function save(store, key, n) {
    try { window[store].setItem(key, n); } catch (_) {}
  }
  function record(key, n) {
    if (!Number.isSafeInteger(n) || n <= (values[key] || 0)) return;
    values[key] = n;
    save("localStorage", "pvval:" + key, n);
    (watchers[key] || []).forEach(function (fn) { fn(n); });
  }
  function watch(key, fn) {
    if (!watchers[key]) {
      watchers[key] = [];
      record(key, Number(read("localStorage", "pvval:" + key)));
      if (key.startsWith("post-")) record(key, Number(read("localStorage", "pvval:page-" + key)));
    }
    watchers[key].push(fn);
    if (values[key]) fn(values[key]);
  }
  async function counter(key, hit) {
    var url = VIEW_API + (hit ? "/hit/" : "/get/") + VIEW_NS + "/" + encodeURIComponent(key);
    var resp = await fetch(url, {cache:"no-store", referrerPolicy:"no-referrer", signal:AbortSignal.timeout(16000)});
    if (!hit && resp.status === 404) return 0;
    if (!resp.ok) throw Error("HTTP " + resp.status);
    var n = (await resp.json()).value;
    if (!Number.isSafeInteger(n) || n < (hit ? 1 : 0)) throw Error("Invalid counter");
    record(key, n);
    return n;
  }
  function initVisitStats() {
    var slug = new URLSearchParams(location.search).get("slug");
    var article = page === "article" && POSTS.some(function (p) { return p.slug === slug; });
    function bind(key, id) {
      watch(key, function (n) {
        $("#" + id + "Value").textContent = n;
        $("#" + id + "Box").style.display = "inline";
      });
      var flag = "pv:" + key;
      var seen = read("sessionStorage", flag) ||
        (key.startsWith("post-") && read("sessionStorage", "pv:page-" + key));
      counter(key, !seen).then(function (n) {
        if (n) save("sessionStorage", flag, "1");
      }).catch(function () {
        // Never replay a write that may have succeeded.
        counter(key, false).catch(function () {});
      });
    }
    bind("site", "visitSite");
    bind(article ? "post-" + slug : "page-" + page, "visitPage");
    ["assets/stats.json", "https://raw.githubusercontent.com/zidurile/zidurile-blog/stats/assets/stats.json"].forEach(function (url) {
      fetch(url, {cache:"no-store",referrerPolicy:"no-referrer"}).then(function (r) {
        return r.json();
      }).then(function (data) {
        Object.keys(data).forEach(function (key) {
          if (/^(site|(?:post|page|like)-[a-zA-Z0-9_-]+)$/.test(key)) record(key, data[key]);
        });
      }).catch(function () {});
    });
    window.addEventListener("storage", function (e) {
      if (e.key && e.key.startsWith("pvval:")) record(e.key.slice(6), Number(e.newValue));
    });
  }

  function initLike(slug) {
    var key = "like-" + slug, flag = "zidurile:liked:" + slug;
    var btn = $("#articleLike"), num = $("b", btn);
    function liked() {
      btn.disabled = true;
      btn.setAttribute("aria-pressed", "true");
      $("span", btn).textContent = "已点赞";
    }
    if (read("localStorage", flag)) liked();
    watch(key, function (n) { num.textContent = n; });
    counter(key, false).then(function (n) {
      if (!values[key] && !n) num.textContent = "0";
    }).catch(function () {});
    window.addEventListener("storage", function (e) { if (e.key === flag && e.newValue) liked(); });
    btn.addEventListener("click", async function () {
      if (read("localStorage", flag)) return liked();
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      try {
        await counter(key, true);
        save("localStorage", flag, "1");
        liked();
        showToast("谢谢你的喜欢！");
      } catch (_) {
        btn.disabled = false;
        showToast("未能确认点赞，请刷新后重试");
      } finally { btn.removeAttribute("aria-busy"); }
    });
  }

  function formatViews(n) {
    n = Number(n) || 0;
    if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return String(n);
  }

  function initArticleViews(slug) {
    var el = document.getElementById("articleViews");
    if (!el || !slug) return;
    watch("post-" + slug, function (value) {
      if (!(value > 0)) return;
      var num = el.querySelector("[data-views]");
      if (num) num.textContent = formatViews(value);
      el.hidden = false;
    });
  }

  /* ---------------- 首页 ---------------- */
  function initHeroActions() {
    var mount = $("#hero-actions");
    if (!mount) return;
    var social = (SITE.social && SITE.social.length ? SITE.social : [
      { icon: "github", label: "GitHub", url: "https://github.com/zidurile" }
    ]).map(function (s) {
      var external = /^https?:/i.test(s.url);
      return '<a class="social-pill" href="' + esc(s.url) + '"' +
        (external ? ' target="_blank" rel="noopener"' : "") + ">" +
        brandIcon(s.icon) + esc(s.label) + "</a>";
    }).join("");
    mount.innerHTML = social;
  }

  function widget(title, iconName, body, extraCls) {
    return '<section class="widget' + (extraCls ? " " + extraCls : "") + '">' +
      '<h3 class="widget__title">' + (iconName ? icon(iconName) : "") + "<span>" + esc(title) + "</span></h3>" +
      body +
    "</section>";
  }

  function latestPostsWidget(excludeSlug, limit) {
    var items = POSTS.filter(function (p) { return p.slug !== excludeSlug; }).slice(0, limit || 5);
    if (!items.length) return '<p class="widget__empty">暂无文章</p>';
    return '<ol class="widget-posts">' + items.map(function (p, i) {
      return '<li class="widget-post">' +
        '<span class="widget-post__num">' + pad(i + 1) + "</span>" +
        '<a class="widget-post__body" href="' + articleHref(p) + '">' +
          '<span class="widget-post__title">' + esc(p.title) + "</span>" +
          '<span class="widget-post__meta">' + esc(dateShort(p.date)) + (p.locked ? " · " + icon("lock") : "") + "</span>" +
        "</a>" +
      "</li>";
    }).join("") + "</ol>";
  }

  function categoryWidget() {
    return '<ul class="widget-cats">' + categoryCounts().map(function (c) {
      return '<li><a class="widget-cat" href="' + catHref(c.name) + '"><span>' + icon("folder") + esc(c.name) + '</span><b>' + c.count + "</b></a></li>";
    }).join("") + "</ul>";
  }

  function tagWidget(limit) {
    var tags = tagCounts().slice(0, limit || 12);
    if (!tags.length) return '<p class="widget__empty">暂无标签</p>';
    return '<div class="widget-tags">' + tags.map(function (t) {
      return '<a class="widget-tag" href="' + tagHref(t.name) + '">#' + esc(t.name) + "<i>" + t.count + "</i></a>";
    }).join("") + "</div>";
  }

  function renderSidebar() {
    var mount = $("#sidebar");
    if (!mount) return;
    var tCount = tagCounts().length;
    var cCount = categoryCounts().length;
    var latest = POSTS[0];
    var random = POSTS.length ? POSTS[Math.floor(Math.random() * POSTS.length)] : null;

    mount.innerHTML =
      widget("公告", "send",
        '<p class="notice-text">' + esc(SITE.description || "") + '。这里的每一条线索都来自实际复现与练习，欢迎交流指正。</p>' +
        '<div class="notice-meta"><span>' + icon("calendar") + "更新于 " + esc(latest ? dateShort(latest.date) : "—") + "</span>" +
        '<a class="notice-link" href="about.html">关于我' + icon("arrowRight") + "</a></div>",
        "widget--notice") +
      '<section class="widget month" id="blogMonth" aria-label="文章日历"></section>' +
      widget("最新文章", "clock", latestPostsWidget("", 5)) +
      widget("分类", "folder", categoryWidget()) +
      widget("标签", "tag", tagWidget(12) +
        '<a class="widget-more" href="tags.html">全部 ' + tCount + " 个标签</a>") +
      widget("站点速览", "layers",
        '<dl class="widget-facts">' +
          "<div><dt>文章</dt><dd>" + POSTS.length + "</dd></div>" +
          "<div><dt>分类</dt><dd>" + cCount + "</dd></div>" +
          "<div><dt>标签</dt><dd>" + tCount + "</dd></div>" +
          "<div><dt>运行</dt><dd>" + runtimeDays() + " 天</dd></div>" +
        "</dl>") +
      (random ? widget("随机文章", "compass",
        '<a class="random-post" href="' + articleHref(random) + '">' +
          '<span class="random-post__cat">' + esc(random.category) + "</span>" +
          '<span class="random-post__title">' + esc(random.title) + "</span>" +
          '<span class="random-post__excerpt">' + esc(random.excerpt) + "</span>" +
          '<span class="read-more">去看看' + icon("arrowRight") + "</span>" +
        "</a>") : "");
    mountCalendar($("#blogMonth"));
  }

  function mountCalendar(root) {
    var first = new Date();
    first.setDate(1);
    var selected = "";
    function key(d) {
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    }
    function draw() {
      var today = key(new Date());
      var year = first.getFullYear(), month = first.getMonth();
      var html = '<div class="month-head"><button data-step="-1" aria-label="上个月">‹</button>' +
        '<button data-step="0" title="回到今天" aria-live="polite">' + year + '年' + (month+1) + '月</button>' +
        '<button data-step="1" aria-label="下个月">›</button></div><div class="month-days">';
      "日一二三四五六".split("").forEach(function (day) { html += "<small>" + day + "</small>"; });
      var offset = first.getDay();
      var cells = 7 * Math.ceil((offset + new Date(year, month+1, 0).getDate()) / 7);
      for (var i = 0; i < cells; i++) {
        var date = new Date(year, month, 1 + i - offset);
        var id = key(date);
        var count = POSTS.filter(function (p) { return dateShort(p.date) === id; }).length;
        var tag = count ? "button" : "span";
        html += "<" + tag + (date.getMonth() !== month ? ' class="outside"' : '') +
          (id === today ? ' aria-current="date"' : '') +
          (count ? ' data-date="' + id + '" aria-pressed="' + (id === selected) + '" aria-label="' + id + '，' + count + ' 篇文章"' : '') +
          ">" + date.getDate() + "</" + tag + ">";
      }
      root.innerHTML = html + "</div>" + POSTS.filter(function (p) {
        return selected && dateShort(p.date) === selected;
      }).map(function (p) {
        return '<a href="' + articleHref(p) + '">' + esc(p.title) + '</a>';
      }).join("");
    }
    root.addEventListener("click", function (event) {
      var btn = event.target.closest("button");
      if (!btn) return;
      if (btn.dataset.date) {
        selected = selected === btn.dataset.date ? "" : btn.dataset.date;
      } else {
        var step = Number(btn.dataset.step);
        if (step) first.setMonth(first.getMonth() + step);
        else { first = new Date(); first.setDate(1); }
        selected = "";
      }
      draw();
      var attr = btn.dataset.date ? "data-date" : "data-step";
      root.querySelector("[" + attr + '="' + btn.getAttribute(attr) + '"]').focus({preventScroll:true});
    });
    draw();
  }

  function runtimeDays() {
    var start = new Date(SITE.startDate || "2026-12-03T00:00:00").getTime();
    return Math.max(0, Math.floor((Date.now() - start) / 86400000));
  }

  function renderHomeStats() {
    var mount = $("#home-stats");
    if (!mount) return;
    var start = new Date(SITE.startDate || "2026-12-03T00:00:00").getTime();
    mount.innerHTML =
      '<a class="stat-item" href="archives.html"><b class="stat-item__num">' + POSTS.length + '</b><span class="stat-item__label">' + icon("book") + "篇文章</span></a>" +
      '<a class="stat-item" href="categories.html"><b class="stat-item__num">' + categoryCounts().length + '</b><span class="stat-item__label">' + icon("folder") + "个分类</span></a>" +
      '<a class="stat-item" href="tags.html"><b class="stat-item__num">' + tagCounts().length + '</b><span class="stat-item__label">' + icon("tag") + "个标签</span></a>" +
      '<div class="stat-item stat-item--plain"><b class="stat-item__num" id="homeStatDays">0</b><span class="stat-item__label">' + icon("clock") + "天运行</span></div>";
    function tick() {
      var el = $("#homeStatDays");
      if (el) el.textContent = Math.max(0, Math.floor((Date.now() - start) / 86400000));
    }
    tick();
    setInterval(tick, 60000);
  }

  function postCard(post) {
    return '<article class="post-card">' +
      '<div class="post-card__top">' +
        '<a class="post-card__cat" href="' + catHref(post.category) + '">' + icon("folder") + esc(post.category) + "</a>" +
        '<span class="post-card__date">' + esc(dateShort(post.date)) + "</span>" +
        (post.locked ? '<span class="post-card__lock" title="加密文章">' + icon("lock") + "加密</span>" : "") +
      "</div>" +
      '<h2 class="post-card__title"><a href="' + articleHref(post) + '">' + esc(post.title) + "</a></h2>" +
      '<p class="post-card__excerpt">' + esc(post.excerpt) + "</p>" +
      '<div class="post-card__foot">' +
        '<ul class="tag-row">' + (post.tags || []).map(function (t) {
          return '<li><a class="tag" href="' + tagHref(t) + '">' + esc(t) + "</a></li>";
        }).join("") + "</ul>" +
        '<a class="read-more" href="' + articleHref(post) + '">阅读全文' + icon("arrowRight") + "</a>" +
      "</div>" +
    "</article>";
  }

  function timelineItem(post) {
    var d = new Date(post.date + "T00:00:00");
    var day = isNaN(d.getTime()) ? "--" : pad(d.getDate());
    var ym = isNaN(d.getTime()) ? "" : (d.getFullYear() + "." + pad(d.getMonth() + 1));
    return '<div class="timeline-item">' +
      '<div class="timeline-item__marker" aria-hidden="true"><b>' + day + "</b><span>" + ym + "</span></div>" +
      postCard(post) +
    "</div>";
  }

  function initHome() {
    renderSidebar();
    renderHomeStats();
    var mount = $("#home-list");
    if (!mount) return;
    mount.classList.add("home-feed--timeline");
    if (!POSTS.length) {
      mount.innerHTML = emptyState("还没有文章", "在 posts.js 中添加第一篇吧");
      return;
    }
    mount.innerHTML =
      '<div class="feed-head">' +
        '<div><span class="eyebrow">Latest</span><h2 class="section-title">最新文章</h2></div>' +
        '<a class="feed-head__link" href="archives.html">查看全部归档' + icon("arrowRight") + "</a>" +
      "</div>" +
      POSTS.map(timelineItem).join("");
  }

  function emptyState(title, text) {
    return '<div class="empty-state">' + icon("search") + "<p><strong>" + esc(title) + "</strong><br>" + esc(text) + "</p></div>";
  }

  /* ---------------- 归档 ---------------- */
  function initArchives() {
    var mount = $("#archive-root");
    if (!mount) return;
    if (!POSTS.length) {
      mount.innerHTML = emptyState("暂无归档", "发布文章后，这里会按年份自动整理");
      return;
    }
    var groups = {};
    POSTS.forEach(function (p) {
      var y = String(p.date).slice(0, 4);
      (groups[y] = groups[y] || []).push(p);
    });
    var years = Object.keys(groups).sort(function (a, b) { return b.localeCompare(a); });
    mount.innerHTML = years.map(function (y) {
      var items = groups[y].map(function (p) {
        return '<li class="archive-item"><a class="archive-link" href="' + articleHref(p) + '">' +
          '<span class="archive-link__date">' + esc(monthDay(p.date)) + "</span>" +
          '<span class="archive-link__title">' + esc(p.title) + (p.locked ? " " + icon("lock", "archive-link__lock") : "") + "</span>" +
          '<span class="archive-link__cat">' + esc(p.category) + "</span>" +
        "</a></li>";
      }).join("");
      return '<h2 class="archive-year" id="year-' + y + '">' + y + ' <span class="archive-year__count">' + groups[y].length + " 篇</span></h2>" +
        '<ul class="archive-list">' + items + "</ul>";
    }).join("");

    var rail = $("#archive-rail");
    if (!rail) return;
    rail.innerHTML = widget("年份索引", "calendar",
      '<ul class="rail-index">' + years.map(function (y) {
        return '<li><a class="rail-index__link" href="#year-' + y + '" data-year="' + y + '"><span>' + y + '</span><b>' + groups[y].length + "</b></a></li>";
      }).join("") + "</ul>" +
      '<div class="rail-total">共 <b>' + POSTS.length + "</b> 篇文章</div>");

    var links = $$(".rail-index__link", rail);
    if (!("IntersectionObserver" in window)) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id.replace("year-", "");
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-year") === id); });
      });
    }, { rootMargin: "-120px 0px -65% 0px", threshold: 0 });
    years.forEach(function (y) {
      var h = document.getElementById("year-" + y);
      if (h) obs.observe(h);
    });
  }

  /* ---------------- 标签 ---------------- */
  function initTags() {
    var cloud = $("#tag-cloud");
    var list = $("#tag-list");
    if (!cloud || !list) return;
    var tags = tagCounts();
    var params = new URLSearchParams(window.location.search);
    var active = params.get("tag");

    if (!tags.length) {
      cloud.innerHTML = '<p class="section-desc">还没有标签</p>';
      list.innerHTML = "";
      return;
    }
    var counts = tags.map(function (t) { return t.count; });
    var min = Math.min.apply(null, counts), max = Math.max.apply(null, counts);
    cloud.innerHTML = tags.map(function (t) {
      var size = max === min ? 1 : 0.9 + ((t.count - min) / (max - min)) * 0.46;
      var isActive = active === t.name ? " is-active" : "";
      return '<a class="tag-cloud__item' + isActive + '" href="' + tagHref(t.name) + '" style="font-size:' + size.toFixed(2) + 'rem">' +
        '<span class="tag-cloud__name">#' + esc(t.name) + '</span><span class="tag-cloud__count">' + t.count + "</span></a>";
    }).join("");

    var filtered = active ? POSTS.filter(function (p) { return (p.tags || []).indexOf(active) !== -1; }) : POSTS;
    var head = active
      ? '<div class="filter-bar">筛选标签：<strong style="color:var(--text)">#' + esc(active) + "</strong>（" + filtered.length + ' 篇）<a class="filter-clear" href="tags.html">' + icon("close") + "清除筛选</a></div>"
      : '<div class="filter-bar">全部文章（' + POSTS.length + " 篇）</div>";
    list.innerHTML = head + (filtered.length
      ? filtered.map(postCard).join("")
      : emptyState("没有匹配的文章", "换一个标签试试"));

    var rail = $("#tags-rail");
    if (rail) {
      rail.innerHTML = widget("标签索引", "hash",
        '<div class="rail-tags">' + tags.map(function (t) {
          return '<a class="rail-tag' + (active === t.name ? " is-active" : "") + '" href="' + tagHref(t.name) + '">#' + esc(t.name) + "<i>" + t.count + "</i></a>";
        }).join("") + "</div>") +
        widget("说明", "compass",
          '<p class="notice-text">字号越大代表相关文章越多；点击标签后主列表只显示带有该标签的文章，再次点击或清除筛选即可恢复全部。</p>' +
          '<div class="notice-meta"><a class="notice-link" href="archives.html">按时间浏览' + icon("arrowRight") + "</a></div>");
    }
  }

  /* ---------------- 分类 ---------------- */
  function initCategories() {
    var grid = $("#category-grid");
    var list = $("#category-list");
    if (!grid || !list) return;
    var cats = categoryCounts();
    var params = new URLSearchParams(window.location.search);
    var active = params.get("cat");
    var max = cats.reduce(function (m, c) { return Math.max(m, c.count); }, 1);
    var iconMap = { "网络安全": "shield", "电子取证": "fingerprint", "大数据": "database", "学习笔记": "book", "算法竞赛": "terminal" };

    if (!cats.length) {
      grid.innerHTML = "";
      list.innerHTML = emptyState("暂无分类", "给文章加上 category 字段就会自动归类");
      return;
    }
    grid.innerHTML = cats.map(function (c) {
      var pct = Math.round((c.count / max) * 100);
      return '<a class="category-card" href="' + catHref(c.name) + '">' +
        '<span class="category-card__icon">' + icon(iconMap[c.name] || "folder") + "</span>" +
        '<h2 class="category-card__name">' + esc(c.name) + "</h2>" +
        '<span class="category-card__meta">' + c.count + " 篇文章</span>" +
        '<span class="category-card__bar"><span style="width:' + pct + '%"></span></span>' +
      "</a>";
    }).join("");

    var filtered = active ? POSTS.filter(function (p) { return p.category === active; }) : POSTS;
    var head = active
      ? '<div class="filter-bar">分类：<strong style="color:var(--text)">' + esc(active) + "</strong>（" + filtered.length + ' 篇）<a class="filter-clear" href="categories.html">' + icon("close") + "清除筛选</a></div>"
      : '<div class="filter-bar">全部文章（' + POSTS.length + " 篇）</div>";
    list.innerHTML = head + (filtered.length
      ? filtered.map(postCard).join("")
      : emptyState("该分类下暂无文章", "换一个分类看看"));

    var rail = $("#cats-rail");
    if (rail) {
      rail.innerHTML = widget("分类索引", "folder",
        '<ul class="rail-index">' + cats.map(function (c) {
          return '<li><a class="rail-index__link' + (active === c.name ? " is-active" : "") + '" href="' + catHref(c.name) + '"><span>' + icon(iconMap[c.name] || "folder") + esc(c.name) + "</span><b>" + c.count + "</b></a></li>";
        }).join("") + "</ul>") +
        widget("最新文章", "clock", latestPostsWidget("", 5));
    }
  }

  /* ---------------- 关于 ---------------- */
  function initAbout() {
    var map = { aboutTags: tagCounts().length, aboutCats: categoryCounts().length, aboutPosts: POSTS.length };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = map[id];
    });

    var rail = $("#about-rail");
    if (!rail) return;
    rail.innerHTML =
      '<div class="profile-card">' +
        '<img class="profile-card__avatar" src="' + esc(SITE.avatar) + '" alt="zidurile 的头像：电次" width="92" height="92">' +
        '<h2 class="profile-card__name">' + esc(SITE.name) + "</h2>" +
        '<p class="profile-card__bio">' + esc(SITE.tagline || "") + "<br>把每一次复现都写清楚</p>" +
        '<div class="profile-stats">' +
          '<a class="profile-stat" href="tags.html"><span class="profile-stat__num">' + tagCounts().length + '</span><span class="profile-stat__label">标签</span></a>' +
          '<a class="profile-stat" href="categories.html"><span class="profile-stat__num">' + categoryCounts().length + '</span><span class="profile-stat__label">分类</span></a>' +
          '<a class="profile-stat" href="archives.html"><span class="profile-stat__num">' + POSTS.length + '</span><span class="profile-stat__label">文章</span></a>' +
        "</div>" +
      "</div>" +
      widget("联系我", "mail",
        '<div class="about-contact">' +
          (SITE.social || []).map(function (s) {
            var external = /^https?:/i.test(s.url);
            return '<a class="side-link" href="' + esc(s.url) + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + brandIcon(s.icon) + esc(s.label) + "</a>";
          }).join("") +
          (SITE.email ? '<a class="side-link" href="mailto:' + esc(SITE.email) + '">' + icon("send") + esc(SITE.email) + "</a>" : "") +
        "</div>") +
      widget("博客运行", "clock",
        '<p class="about-runtime">已稳定运行 <b id="aboutDays">0</b> 天</p>' +
        '<p class="widget__note">从 ' + esc(dateLong((SITE.startDate || "2026-12-03").slice(0, 10))) + " 开始记录</p>");

    var daysEl = $("#aboutDays");
    if (daysEl) {
      var start = new Date(SITE.startDate || "2026-12-03T00:00:00").getTime();
      daysEl.textContent = Math.max(0, Math.floor((Date.now() - start) / 86400000));
    }
  }

  /* ---------------- 文章 ---------------- */
  function initArticle() {
    var host = $("#article-root");
    if (!host) return;
    var slug = new URLSearchParams(window.location.search).get("slug");
    var index = POSTS.findIndex(function (p) { return p.slug === slug; });
    if (index === -1) {
      host.innerHTML = '<div class="empty-state" style="margin:40px 0">' + icon("book") +
        "<p><strong>没有找到这篇文章</strong><br>它可能被重命名或删除了<br><a href=\"index.html\" style=\"color:var(--primary)\">回到首页</a></p></div>";
      var tocHost = $("#toc-root");
      if (tocHost) tocHost.innerHTML = "";
      return;
    }
    var post = POSTS[index];
    if (post.encrypted && !post.content) {
      renderLockedArticle(post, index, host);
      return;
    }
    renderArticle(post, index);
  }

  function renderLockedArticle(post, index, host) {
    document.title = post.title + " · zidurile";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", post.excerpt);
    var tocHost = $("#toc-root");
    if (tocHost) tocHost.innerHTML = '<div class="toc"><div class="toc__title">目录</div><p class="toc__empty">解锁后显示本文目录</p></div>';
    var relatedHost = $("#related-root");
    if (relatedHost) relatedHost.innerHTML = "";
    renderArticleRail(post);

    host.innerHTML =
      '<div class="lock-card">' +
        '<div class="lock-card__badge">' + icon("lock") + "加密文章</div>" +
        '<h1 class="lock-card__title">' + esc(post.title) + "</h1>" +
        '<p class="lock-card__desc">这篇文章已加密，请输入访问密码后阅读。</p>' +
        '<div class="lock-card__form">' +
          '<input class="lock-card__input" id="lockPassword" type="password" placeholder="访问密码" autocomplete="current-password" aria-label="访问密码" spellcheck="false">' +
          '<button class="lock-card__btn" id="lockSubmit" type="button">解锁</button>' +
        "</div>" +
        '<p class="lock-card__error" id="lockError" role="alert" hidden></p>' +
      "</div>";

    var input = $("#lockPassword", host);
    var btn = $("#lockSubmit", host);
    var err = $("#lockError", host);
    var busy = false;

    function fail(msg) {
      err.textContent = msg;
      err.hidden = false;
      input.focus();
      input.select();
    }

    function tryUnlock() {
      if (busy) return;
      var password = input.value;
      if (!password) { fail("请输入访问密码"); return; }
      busy = true;
      btn.disabled = true;
      btn.textContent = "解密中…";
      err.hidden = true;
      var enc = post.encrypted;
      deriveLockKey(password, enc).then(function (key) {
        return decryptLockedPost(enc, key).then(function (html) {
          post.content = html;
          renderArticle(post, index, key);
        });
      }).catch(function (e) {
        fail(e && e.message === "crypto-unavailable" ? "此浏览器不支持解密" : "密码不正确，请重试");
        busy = false;
        btn.disabled = false;
        btn.textContent = "解锁";
      });
    }

    btn.addEventListener("click", tryUnlock);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") tryUnlock(); });
    setTimeout(function () { input.focus(); }, 30);
  }

  function renderArticle(post, index, key) {
    var host = $("#article-root");
    var newer = POSTS[index - 1];
    var older = POSTS[index + 1];

    document.title = post.title + " · zidurile";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", post.excerpt);

    host.innerHTML =
      '<article class="article">' +
        '<header class="article__head">' +
          '<a class="article__cat" href="' + catHref(post.category) + '">' + icon("folder") + esc(post.category) + "</a>" +
          '<h1 class="article__title">' + esc(post.title) + "</h1>" +
          '<div class="article__meta">' +
            "<span>" + icon("calendar") + esc(dateLong(post.date)) + "</span>" +
            "<span>" + icon("clock") + "约 " + readingTime(post.content) + " 分钟阅读</span>" +
            '<span class="article__views" id="articleViews" hidden title="文章浏览量">' + icon("eye") + '<b data-views>0</b> 次浏览</span>' +
            '<button class="post-like" type="button" id="articleLike" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-3 5 6-1 12 6 18-1 27 5 21 12Z"/></svg><span>点赞</span><b aria-live="polite">—</b></button>' +
            (post.updated && post.updated !== post.date ? "<span>更新于 " + esc(dateLong(post.updated)) + "</span>" : "") +
          "</div>" +
          '<ul class="tag-row article__tags">' + (post.tags || []).map(function (t) {
            return '<li><a class="tag" href="' + tagHref(t) + '">#' + esc(t) + "</a></li>";
          }).join("") + "</ul>" +
        "</header>" +
        '<div class="prose" id="articleBody">' + post.content + "</div>" +
        '<footer class="article__foot">' +
          '<div class="copyright">' +
            '<div class="copyright__title">' + icon("shield") + "版权与转载</div>" +
            "<p>作者：zidurile</p>" +
            "<p>本文首发于 zidurile 博客，转载请注明作者与出处</p>" +
            '<p>原文链接：<a href="' + articleHref(post) + '">' + esc(post.title) + "</a></p>" +
          "</div>" +
          '<div class="article-nav">' +
            (older
              ? '<a class="article-nav__item" href="' + articleHref(older) + '"><span class="article-nav__label">' + icon("arrowLeft") + " 上一篇</span><span class=\"article-nav__title\">" + esc(older.title) + "</span></a>"
              : '<span></span>') +
            (newer
              ? '<a class="article-nav__item article-nav__item--next" href="' + articleHref(newer) + '"><span class="article-nav__label">下一篇 ' + icon("arrowRight") + '</span><span class="article-nav__title">' + esc(newer.title) + "</span></a>"
              : '<span></span>') +
          "</div>" +
        "</footer>" +
      "</article>";

    if (key) decryptLockedImages(host, key);
    buildToc(post);
    buildMobileToc();
    addCopyButtons();
    renderRelated(post);
    renderArticleRail(post);
    initArticleViews(post.slug);
    initLike(post.slug);
  }

  function renderArticleRail(post) {
    var host = $("#article-rail-extra");
    if (!host) return;
    host.innerHTML =
      widget("最新文章", "clock", latestPostsWidget(post.slug, 4)) +
      widget("标签", "tag", tagWidget(10) +
        '<a class="widget-more" href="tags.html">全部标签</a>');
  }

  function relatedPosts(post) {
    var tags = post.tags || [];
    if (!tags.length) return [];
    return POSTS.filter(function (p) { return p.slug !== post.slug; })
      .map(function (p) {
        var shared = (p.tags || []).filter(function (t) { return tags.indexOf(t) !== -1; });
        return { post: p, score: shared.length, shared: shared };
      })
      .filter(function (item) { return item.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 3);
  }

  function renderRelated(post) {
    var items = relatedPosts(post);
    var host = $("#related-root");
    if (!host) return;
    if (!items.length) { host.innerHTML = ""; return; }
    host.innerHTML =
      '<section class="related" aria-label="相关文章">' +
        '<h2 class="related__title">' + icon("layers") + "相关文章</h2>" +
        '<div class="related-grid">' +
          items.map(function (item) {
            return '<a class="related-card" href="' + articleHref(item.post) + '">' +
              '<span class="related-card__cat">' + esc(item.post.category) + "</span>" +
              '<span class="related-card__title">' + esc(item.post.title) + "</span>" +
              '<span class="related-card__tags">' + item.shared.slice(0, 3).map(function (t) { return "#" + esc(t); }).join(" ") + "</span>" +
            "</a>";
          }).join("") +
        "</div>" +
      "</section>";
  }

  function buildMobileToc() {
    var content = $("#articleBody");
    var head = $(".article__head");
    if (!content || !head) return;
    var heads = $$("h2, h3", content);
    if (heads.length < 2) return;
    var items = heads.map(function (h) {
      if (!h.id) h.id = "msec-" + Math.random().toString(36).slice(2, 7);
      var cls = h.tagName === "H3" ? ' class="toc--h3"' : "";
      return "<li" + cls + '><a href="#' + h.id + '">' + esc(h.textContent) + "</a></li>";
    }).join("");
    var details = document.createElement("details");
    details.className = "toc-mobile";
    details.innerHTML =
      "<summary>" + icon("menu") + "<span>本文目录</span><span class=\"toc-mobile__count\">" + heads.length + " 节</span></summary>" +
      '<ul class="toc-mobile__list">' + items + "</ul>";
    head.insertAdjacentElement("afterend", details);
    details.addEventListener("click", function (e) {
      if (e.target.closest('a[href^="#"]')) details.removeAttribute("open");
    });
  }

  function buildToc(post) {
    var tocHost = $("#toc-root");
    var content = $("#articleBody");
    if (!tocHost || !content) return;
    var heads = $$("h2, h3", content);
    if (!heads.length) {
      tocHost.innerHTML = '<div class="toc"><div class="toc__title">目录</div><p class="toc__empty">本文暂无小标题</p></div>';
      return;
    }
    var items = heads.map(function (h, i) {
      if (!h.id) h.id = "sec-" + (i + 1);
      var level = h.tagName === "H3" ? "toc--h3" : "toc--h2";
      return '<li class="' + level + '"><a href="#' + h.id + '">' + esc(h.textContent) + "</a></li>";
    }).join("");
    tocHost.innerHTML = '<nav class="toc" aria-label="文章目录"><div class="toc__title">目录</div><ul class="toc__list">' + items + "</ul></nav>";

    var links = $$(".toc__list a", tocHost);
    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id); });
      });
    }, { rootMargin: "-88px 0px -70% 0px", threshold: 0 });
    heads.forEach(function (h) { observer.observe(h); });
  }

  function addCopyButtons() {
    $$("#articleBody pre").forEach(function (pre) {
      var code = pre.querySelector("code");
      if (!code) return;
      highlightCode(code);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.innerHTML = icon("copy") + "<span>复制</span>";
      btn.addEventListener("click", function () {
        copyText(code.innerText).then(function (ok) {
          btn.innerHTML = icon(ok ? "check" : "close") + "<span>" + (ok ? "已复制" : "失败") + "</span>";
          if (ok) showToast("代码已复制到剪贴板");
          setTimeout(function () { btn.innerHTML = icon("copy") + "<span>复制</span>"; }, 1800);
        });
      });
      pre.appendChild(btn);
    });
  }

  function highlightCode(code) {
    if (!window.hljs || !code || code.dataset.highlighted === "yes") return;
    try {
      window.hljs.highlightElement(code);
      code.dataset.highlighted = "yes";
    } catch (e) {}
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function showToast(msg) {
    var toast = $(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { toast.classList.remove("is-visible"); }, 1800);
  }

  /* ---------------- 搜索 ---------------- */
  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    var needle = esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    try {
      return safe.replace(new RegExp("(" + needle + ")", "ig"), "<mark>$1</mark>");
    } catch (e) { return safe; }
  }

  function initSearch() {
    var mount = $("#search-overlay");
    if (!mount) return;
    mount.className = "search-overlay";
    mount.innerHTML =
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="站内搜索">' +
        '<div class="search-field">' + icon("search") +
          '<input class="search-input" id="searchInput" type="search" placeholder="搜索标题、标签或分类…" autocomplete="off" spellcheck="false" aria-label="搜索关键词" role="combobox" aria-expanded="false" aria-controls="searchResults" aria-autocomplete="list">' +
          '<span class="search-hint">ESC</span>' +
          '<button class="nav-icon" type="button" id="searchClose" aria-label="关闭搜索" style="width:30px;height:30px">' + icon("close") + "</button>" +
        "</div>" +
        '<div class="search-results" id="searchResults" role="listbox" aria-label="搜索结果"></div>' +
        '<div class="search-foot"><span>' + icon("arrowUp") + icon("arrowDown") + "选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span></div>" +
      "</div>";

    var input = $("#searchInput");
    var results = $("#searchResults");
    var isOpen = false;
    var activeIndex = -1;
    var hits = [];
    var lastQuery = "";

    function setActive(i) {
      var nodes = $$(".search-result", results);
      if (!nodes.length) return;
      activeIndex = (i + nodes.length) % nodes.length;
      nodes.forEach(function (n, idx) {
        var on = idx === activeIndex;
        n.classList.toggle("is-active", on);
        n.setAttribute("aria-selected", on ? "true" : "false");
      });
      var node = nodes[activeIndex];
      if (node && node.scrollIntoView) node.scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", node ? node.id : "");
    }

    function search(q) {
      q = (q || "").trim();
      lastQuery = q;
      activeIndex = -1;
      input.setAttribute("aria-activedescendant", "");
      var lower = q.toLowerCase();
      if (!lower) {
        hits = [];
        results.innerHTML = '<div class="search-empty">输入关键词，搜索 ' + POSTS.length + " 篇文章</div>";
        input.setAttribute("aria-expanded", "false");
        return;
      }
      hits = POSTS.filter(function (p) {
        var hay = [p.title, p.excerpt, p.category].concat(p.tags || []).join(" ").toLowerCase();
        return hay.indexOf(lower) !== -1;
      }).slice(0, 12);
      if (!hits.length) {
        results.innerHTML = '<div class="search-empty">没有找到与「' + esc(q) + "」相关的文章</div>";
        input.setAttribute("aria-expanded", "false");
        return;
      }
      results.innerHTML = hits.map(function (p, i) {
        return '<a class="search-result" id="search-opt-' + i + '" role="option" aria-selected="false" href="' + articleHref(p) + '">' +
          '<div class="search-result__title">' + highlight(p.title, lastQuery) + "</div>" +
          '<div class="search-result__meta"><span>' + highlight(p.category, lastQuery) + "</span><span>" + esc(dateShort(p.date)) + "</span><span>" + (p.tags || []).map(function (t) { return highlight("#" + t, lastQuery); }).join(" ") + "</span></div>" +
        "</a>";
      }).join("");
      input.setAttribute("aria-expanded", "true");
    }

    function open() {
      isOpen = true;
      mount.classList.add("is-open");
      document.body.style.overflow = "hidden";
      input.value = "";
      search("");
      setTimeout(function () { input.focus(); }, 40);
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      mount.classList.remove("is-open");
      document.body.style.overflow = "";
      input.setAttribute("aria-expanded", "false");
    }

    $$("[data-search-trigger]").forEach(function (t) { t.addEventListener("click", open); });
    $("#searchClose").addEventListener("click", close);
    mount.addEventListener("click", function (e) { if (e.target === mount) close(); });
    input.addEventListener("input", function () { search(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (hits.length) setActive(activeIndex + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (hits.length) setActive(activeIndex - 1); }
      else if (e.key === "Enter") {
        var target = hits[activeIndex] || hits[0];
        if (target) window.location.href = articleHref(target);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
      else if (e.key === "/" && !typing && !isOpen) { e.preventDefault(); open(); }
    });
  }

  /* ---------------- 启动 ---------------- */
  /* ---------------- 音乐播放器 ---------------- */
  var MUSIC_VOL_KEY = "zidurile-music-vol";
  function initMusicPlayer() {
    if (document.getElementById("musicPlayer")) return;

    var root = document.createElement("div");
    root.className = "music-player";
    root.id = "musicPlayer";
    root.innerHTML =
      '<section class="music-panel" id="musicPanel" hidden aria-label="音乐播放器">' +
        '<div class="music-panel__head">' +
          '<span class="music-panel__label">' + icon("music") + '随身听</span><button type="button" id="addAudio">添加本地音乐</button><input hidden type="file" id="audioFiles" accept="audio/*" multiple>' +
          '<button class="music-iconbtn" id="musicClose" type="button" aria-label="收起播放器">' + icon("close") + "</button>" +
        "</div>" +
        '<div class="music-hero">' +
          '<div class="music-hero__bg" id="musicHeroBg"></div>' +
          '<div class="music-cover">' +
            '<img id="musicCover" alt="" width="72" height="72" hidden>' +
            '<span class="music-cover__placeholder">' + icon("music") + "</span>" +
          "</div>" +
          '<div class="music-now__meta">' +
            '<div class="music-now__title" id="musicTitle">正在加载歌单…</div>' +
            '<div class="music-now__artist" id="musicArtist"></div>' +
            '<div class="music-now__state" id="musicState">等待播放</div>' +
          "</div>" +
        "</div>" +
        '<div class="music-seek">' +
          '<input class="music-range" id="musicSeek" type="range" min="0" max="100" step="0.1" value="0" aria-label="播放进度">' +
          '<div class="music-times"><span id="musicCur">0:00</span><span id="musicDur">0:00</span></div>' +
        "</div>" +
        '<div class="music-controls">' +
          '<button class="music-iconbtn" id="musicPrev" type="button" aria-label="上一首">' + icon("prev") + "</button>" +
          '<button class="music-play" id="musicPlay" type="button" aria-label="播放">' + icon("play") + "</button>" +
          '<button class="music-iconbtn" id="musicNext" type="button" aria-label="下一首">' + icon("next") + "</button>" +
          '<span class="music-spacer"></span>' +
          '<button class="music-iconbtn" id="musicMute" type="button" aria-label="静音">' + icon("volume") + "</button>" +
          '<input class="music-volume" id="musicVolume" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="音量">' +
        "</div>" +
        '<div class="music-list__head"><span>播放列表</span><span id="musicCount">0 首</span></div>' +
        '<ul class="music-list" id="musicList"></ul>' +
      "</section>" +
      '<button class="music-toggle" id="musicToggle" type="button" aria-label="打开音乐播放器" aria-expanded="false">' +
        '<span class="music-toggle__disc">' +
          '<img class="music-toggle__cover" id="musicToggleCover" alt="" hidden>' +
          '<span class="music-toggle__icon">' + icon("music") + "</span>" +
        "</span>" +
      "</button>";
    document.body.appendChild(root);

    var panel = $("#musicPanel");
    var toggle = $("#musicToggle");
    var listEl = $("#musicList");
    var seek = $("#musicSeek");
    var volEl = $("#musicVolume");
    var titleEl = $("#musicTitle");
    var artistEl = $("#musicArtist");
    var coverEl = $("#musicCover");
    var toggleCoverEl = $("#musicToggleCover");
    var heroBg = $("#musicHeroBg");
    var playBtn = $("#musicPlay");
    var muteBtn = $("#musicMute");
    var curEl = $("#musicCur");
    var durEl = $("#musicDur");
    var stateEl = $("#musicState");
    var countEl = $("#musicCount");

    var audio = new Audio();
    audio.preload = "metadata";
    var tracks = [];
    var index = 0;
    var loaded = false;
    var hasSrc = false;
    var wantPlay = false;
    var vol = 0.8;
    try { var storedVol = localStorage.getItem(MUSIC_VOL_KEY); if (storedVol !== null) vol = Number(storedVol); } catch (e) {}
    if (!(vol >= 0 && vol <= 1)) vol = 0.8;
    audio.volume = vol;
    volEl.value = String(vol);

    function fmt(t) {
      if (!isFinite(t) || t < 0) t = 0;
      var m = Math.floor(t / 60);
      var s = Math.floor(t % 60);
      return m + ":" + (s < 10 ? "0" : "") + s;
    }
    function setFill(input, pct) {
      pct = Math.max(0, Math.min(100, isFinite(pct) ? pct : 0));
      input.style.setProperty("--p", pct + "%");
    }
    function inputPct(input) {
      var max = Number(input.max) || 100;
      return ((Number(input.value) || 0) / max) * 100;
    }
    function setPlayState(playing) {
      playBtn.innerHTML = icon(playing ? "pause" : "play");
      playBtn.setAttribute("aria-label", playing ? "暂停" : "播放");
      root.classList.toggle("is-playing", playing);
      stateEl.textContent = playing ? "正在播放" : (hasSrc ? "已暂停" : "等待播放");
      var act = listEl.querySelector(".music-item.is-active");
      if (act) act.classList.toggle("is-playing", playing);
    }
    function scrollActive() {
      var el = listEl.querySelector(".music-item.is-active");
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    }
    function paintCover(t) {
      var src = t.picHi || t.pic || "";
      if (src) {
        coverEl.hidden = false;
        coverEl.src = src;
        heroBg.style.backgroundImage = 'url("' + src.replace(/"/g, "%22") + '")';
      } else {
        coverEl.hidden = true;
        coverEl.removeAttribute("src");
        heroBg.style.backgroundImage = "none";
      }
      var toggleSrc = t.picSm || src;
      if (toggleCoverEl) {
        if (toggleSrc) {
          toggleCoverEl.hidden = false;
          if (toggleCoverEl.getAttribute("src") !== toggleSrc) toggleCoverEl.src = toggleSrc;

        } else {
          toggleCoverEl.hidden = true;
          toggleCoverEl.removeAttribute("src");
        }
      }
    }
    function applyTrack() {
      if (!tracks.length) return;
      audio.src = tracks[index].url;
      audio.load();
      hasSrc = true;
      seek.value = "0";
      setFill(seek, 0);
      curEl.textContent = "0:00";
      durEl.textContent = "0:00";
    }
    function loadIndex(i, autoplay) {
      if (!tracks.length) return;
      index = ((i % tracks.length) + tracks.length) % tracks.length;
      var t = tracks[index];
      titleEl.textContent = t.name || "未知曲目";
      artistEl.textContent = t.artist || "";
      paintCover(t);
      $$(".music-item", listEl).forEach(function (el) {
        var same = Number(el.getAttribute("data-index")) === index;
        el.classList.toggle("is-active", same);
        if (!same) el.classList.remove("is-playing");
      });
      hasSrc = false;
      root.classList.remove("is-playing");
      if (autoplay) {
        applyTrack();
        playCurrent();
      } else {
        stateEl.textContent = "等待播放";
        seek.value = "0";
        setFill(seek, 0);
        curEl.textContent = "0:00";
        durEl.textContent = "0:00";
      }
      scrollActive();
    }
    function playCurrent() {
      wantPlay = true;
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) {
        if (!wantPlay || err.name === "AbortError") return;
        wantPlay = false;
        setPlayState(false);
        if (err && err.name === "NotAllowedError") stateEl.textContent = "点击播放继续";
      });
    }
    function goNext(autoplay) { loadIndex(index + 1, autoplay); }

    coverEl.addEventListener("error", function () {
      var t = tracks[index];
      if (!t) return;
      if (t.pic && coverEl.getAttribute("src") !== t.pic) {
        coverEl.src = t.pic;
        heroBg.style.backgroundImage = 'url("' + t.pic.replace(/"/g, "%22") + '")';
      } else {
        coverEl.hidden = true;
      }
    });

    audio.addEventListener("loadedmetadata", function () {
      durEl.textContent = fmt(audio.duration);
    });
    audio.addEventListener("timeupdate", function () {
      var d = audio.duration;
      if (d > 0) {
        var pct = (audio.currentTime / d) * 100;
        seek.value = String(pct);
        setFill(seek, pct);
      }
      curEl.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener("play", function () { setPlayState(true); });
    audio.addEventListener("pause", function () { setPlayState(false); });
    audio.addEventListener("ended", function () { goNext(true); });
    audio.addEventListener("error", function () {
      wantPlay = hasSrc = false;
      setPlayState(false);
      stateEl.textContent = "播放失败，请重试或切换曲目";
    });

    playBtn.addEventListener("click", function () {
      if (!tracks.length) return;
      if (audio.paused) {
        if (!hasSrc) applyTrack();
        playCurrent();
      } else {
        wantPlay = false;
        audio.pause();
      }
    });
    $("#musicNext").addEventListener("click", function () { goNext(true); });
    $("#musicPrev").addEventListener("click", function () { loadIndex(index - 1, true); });
    seek.addEventListener("input", function () {
      setFill(seek, inputPct(seek));
      var d = audio.duration;
      if (d > 0) audio.currentTime = (Number(seek.value) / 100) * d;
    });
    volEl.addEventListener("input", function () {
      var nv = Number(volEl.value);
      audio.volume = nv;
      audio.muted = false;
      muteBtn.innerHTML = icon("volume");
      muteBtn.setAttribute("aria-label", "静音");
      setFill(volEl, inputPct(volEl));
      try { localStorage.setItem(MUSIC_VOL_KEY, String(nv)); } catch (e) {}
    });
    muteBtn.addEventListener("click", function () {
      audio.muted = !audio.muted;
      muteBtn.innerHTML = icon(audio.muted ? "volumeMute" : "volume");
      muteBtn.setAttribute("aria-label", audio.muted ? "取消静音" : "静音");
    });

    function renderList() {
      listEl.innerHTML = tracks.map(function (t, i) {
        return "<li>" +
          '<button class="music-item' + (t.unavailable ? " is-unavailable" : "") + '" type="button" data-index="' + i + '"' + (t.unavailable ? ' aria-disabled="true"' : "") + ">" +
            '<span class="music-item__thumb">' +
              '<img class="music-item__cover" loading="lazy" alt="" src="' + esc(t.picSm || t.pic || "") + '">' +
              '<span class="music-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
            "</span>" +
            '<span class="music-item__body">' +
              '<span class="music-item__name">' + esc(t.name || "未知曲目") + "</span>" +
              '<span class="music-item__artist">' + esc(t.artist || "") + "</span>" +
            "</span>" +
            '<span class="music-item__badge">不可播</span>' +
          "</button></li>";
      }).join("");
      $$(".music-item__cover", listEl).forEach(function (img) {
        img.addEventListener("error", function () {
          var btn = img.closest(".music-item");
          var idx = btn ? Number(btn.getAttribute("data-index")) : -1;
          var t = tracks[idx];
          if (t && t.pic && img.getAttribute("src") !== t.pic) img.src = t.pic;
          else img.style.visibility = "hidden";
        });
      });
    }
    listEl.addEventListener("click", function (e) {
      var btn = e.target.closest(".music-item");
      if (!btn) return;
      var i = Number(btn.getAttribute("data-index"));
      loadIndex(i, true);
    });

    function loadPlaylist() {
      if (loaded) return;
      loaded = true;
      tracks.push({name: "A Mozart Reincarnated (莫扎特的重生)", artist: "Ennio Morricone", url: "assets/audio/mozart.mp3", pic: "assets/audio/mozart.jpg"});
      renderList();
      countEl.textContent = tracks.length + " 首";
      loadIndex(0, false);
    }
    $("#addAudio").onclick = function () { $("#audioFiles").click(); };
    $("#audioFiles").onchange = function () {
      var start = tracks.length;
      Array.from(this.files).forEach(function (file) {
        if (file.type && !file.type.startsWith("audio/")) return;
        tracks.push({name: file.name.replace(/\.[^.]+$/, ""), artist: "本地音乐 · 仅本页", url: URL.createObjectURL(file), pic: SITE.avatar});
      });
      this.value = "";
      if (tracks.length === start) return showToast("请选择音频文件");
      renderList();
      countEl.textContent = tracks.length + " 首";
      loadIndex(start, true);
    };

    function openPanel() {
      panel.hidden = false;
      root.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      loadPlaylist();
      setTimeout(scrollActive, 60);
    }
    function closePanel() {
      panel.hidden = true;
      root.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    toggle.addEventListener("click", function () {
      if (panel.hidden) openPanel(); else closePanel();
    });
    $("#musicClose").addEventListener("click", closePanel);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) closePanel();
    });

    setFill(volEl, vol * 100);

    var eager = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1200); };
    loadPlaylist();
  }

  var RUNTIME_POS_KEY = "zidurile-runtime-pos";
  function initRuntimeFloat() {
    if (document.getElementById("runtimeFloat")) return;
    var start = new Date(SITE.startDate || "2026-12-03T00:00:00").getTime();
    var el = document.createElement("div");
    el.className = "runtime-float";
    el.id = "runtimeFloat";
    el.setAttribute("role", "timer");
    el.setAttribute("aria-label", "博客运行时长");
    el.title = "拖动可移动，双击复位";
    el.innerHTML =
      '<span class="runtime-float__body">' +
        '<span class="runtime-float__days">运行 <b data-rt="d"></b> 天</span>' +
        '<span class="runtime-float__time"><b data-rt="h"></b>:<b data-rt="m"></b>:<b data-rt="s"></b></span>' +
      "</span>";
    document.body.appendChild(el);

    function tick() {
      var diff = Math.max(0, Date.now() - start);
      var map = {
        d: Math.floor(diff / 86400000),
        h: pad(Math.floor((diff % 86400000) / 3600000)),
        m: pad(Math.floor((diff % 3600000) / 60000)),
        s: pad(Math.floor((diff % 60000) / 1000))
      };
      Object.keys(map).forEach(function (k) {
        var node = el.querySelector('[data-rt="' + k + '"]');
        if (!node || node.textContent === String(map[k])) return;
        var changed = !!node.textContent;
        node.textContent = map[k];
        if (changed && node.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          node.animate([{ transform: "translateY(3px)", opacity: 0.45 }, { transform: "none", opacity: 1 }],
            { duration: 200, easing: "ease-out" });
        }
      });
    }
    tick();
    setInterval(tick, 1000);

    function clamp(left, top) {
      var w = el.offsetWidth || 200, h = el.offsetHeight || 48;
      var maxL = Math.max(8, window.innerWidth - w - 8);
      var maxT = Math.max(8, window.innerHeight - h - 8);
      return { left: Math.min(Math.max(8, left), maxL), top: Math.min(Math.max(8, top), maxT) };
    }
    function place(left, top) {
      var pos = clamp(left, top);
      el.style.left = pos.left + "px";
      el.style.top = pos.top + "px";
      el.style.right = "auto";
      el.style.bottom = "auto";
    }
    function reset() {
      el.style.left = "";
      el.style.top = "";
      el.style.right = "";
      el.style.bottom = "";
      try { localStorage.removeItem(RUNTIME_POS_KEY); } catch (e) {}
    }
    try {
      var saved = JSON.parse(localStorage.getItem(RUNTIME_POS_KEY) || "null");
      if (saved && typeof saved.left === "number" && typeof saved.top === "number") place(saved.left, saved.top);
    } catch (e) {}

    var drag = null;
    el.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      var rect = el.getBoundingClientRect();
      drag = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, moved: false };
      el.classList.add("is-dragging");
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    el.addEventListener("pointermove", function (e) {
      if (!drag) return;
      drag.moved = true;
      place(e.clientX - drag.dx, e.clientY - drag.dy);
    });
    function endDrag(e) {
      if (!drag) return;
      el.classList.remove("is-dragging");
      if (drag.moved) {
        var rect = el.getBoundingClientRect();
        try { localStorage.setItem(RUNTIME_POS_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) })); } catch (_) {}
      }
      drag = null;
      if (e && e.pointerId !== undefined) { try { el.releasePointerCapture(e.pointerId); } catch (_) {} }
    }
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("dblclick", reset);
    window.addEventListener("resize", function () {
      if (el.style.left) {
        var rect = el.getBoundingClientRect();
        place(rect.left, rect.top);
      }
    });
  }

  function boot() {
    initHeroActions();
    renderRail();
    renderHeader();
    renderDrawer();
    initTheme();
    initBackToTop();
    initPreloader();
    initTyping();
    initScroll();
    initSearch();
    renderFooter();
    initVisitStats();
    initMusicPlayer();
    initRuntimeFloat();

    if (page === "home") initHome();
    else if (page === "archives") initArchives();
    else if (page === "tags") initTags();
    else if (page === "categories") initCategories();
    else if (page === "about") initAbout();
    else if (page === "article") initArticle();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
