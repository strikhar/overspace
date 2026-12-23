/* ==========================================================================
   Overspace — site.js
   No dependencies. Everything degrades: no JS → readable page,
   prefers-reduced-motion → no autoplay, no starfield motion, no transitions.
   ========================================================================== */

/* ---- Studio capacity: edit these three lines each month ---- */
window.OVERSPACE = {
  perMonth: 4,               // projects we take on per month
  booked: 4,                 // how many of those are taken right now
  nextOpening: "mid-January", // shown when booked >= perMonth
  email: "hi@overspace.co",
};

(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ------------------------------------------------------------------
     Capacity — fills every [data-cap] element from window.OVERSPACE
     ------------------------------------------------------------------ */
  (function capacity() {
    var c = window.OVERSPACE;
    var full = c.booked >= c.perMonth;
    var open = Math.max(0, c.perMonth - c.booked);
    var map = {
      "per-month": String(c.perMonth),
      "booked": String(c.booked),
      "open": String(open),
      "next": c.nextOpening,
      "status-short": full ? "At capacity" : open + " slot" + (open === 1 ? "" : "s") + " open",
      "status-full": full ? "At capacity · Booking " + c.nextOpening : open + " of " + c.perMonth + " slots open this month",
      "headline": full ? "Fully booked." : open + " slot" + (open === 1 ? "" : "s") + " left.",
    };
    $$("[data-cap]").forEach(function (el) {
      var k = el.getAttribute("data-cap");
      if (map[k] != null) el.textContent = map[k];
    });
    $$("[data-cap-full]").forEach(function (el) { el.hidden = !full; });
    $$("[data-cap-open]").forEach(function (el) { el.hidden = full; });
    $$(".slot").forEach(function (el, i) {
      var taken = i < c.booked;
      el.classList.toggle("is-open", !taken);
      var st = $(".slot__label", el);
      if (st) st.textContent = taken ? "Booked" : "Open";
      var stamp = $(".slot__stamp", el);
      if (stamp) stamp.hidden = !taken;
    });
    if (!full) doc.classList.add("has-capacity");
  })();

  /* ------------------------------------------------------------------
     Nav: solid on scroll, hide on scroll down, burger menu
     ------------------------------------------------------------------ */
  (function nav() {
    var nav = $(".nav");
    if (!nav) return;
    var lastY = window.scrollY;
    function onScroll() {
      var y = window.scrollY;
      nav.classList.toggle("is-scrolled", y > 24);
      if (!doc.classList.contains("nav-open")) nav.classList.toggle("is-hidden", y > lastY && y > 400);
      lastY = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    var burger = $(".nav__burger");
    if (burger) burger.addEventListener("click", function () {
      var open = doc.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { doc.classList.remove("nav-open"); }); });
  })();

  /* ------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------ */
  (function reveals() {
    var els = $$(".reveal, .split, .img-reveal, [data-inview]");
    if (!("IntersectionObserver" in window) || reduce) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ------------------------------------------------------------------
     Count-up numbers: <span data-count="40">0</span>
     ------------------------------------------------------------------ */
  (function counters() {
    var els = $$("[data-count]");
    if (!els.length) return;
    function run(el) {
      var to = parseFloat(el.getAttribute("data-count"));
      var dec = (el.getAttribute("data-count").split(".")[1] || "").length;
      if (reduce) { el.textContent = to.toFixed(dec); return; }
      var t0 = performance.now(), dur = 1800;
      (function tick(t) {
        var p = clamp((t - t0) / dur, 0, 1);
        var e = 1 - Math.pow(1 - p, 4);
        el.textContent = (to * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ------------------------------------------------------------------
     Starfield — a slow drift behind the hero and page heads
     ------------------------------------------------------------------ */
  var starRGB = "15,15,13";
  function readStar(el) {
    var v = getComputedStyle(el || doc).getPropertyValue("--star").trim();
    if (v) starRGB = v.replace(/\s+/g, "");
  }
  readStar();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { readStar(); });

  function Stars(canvas, opts) {
    this.c = canvas;
    this.ctx = canvas.getContext("2d");
    this.density = opts.density || 0.00018;
    this.colorFrom = opts.colorFrom || null; // element whose --star to use
    this.mx = 0; this.my = 0; this.tmx = 0; this.tmy = 0;
    this.visible = true;
    this.pts = [];
    this.resize();
    var self = this;
    window.addEventListener("resize", function () { self.resize(); });
    if (finePointer) window.addEventListener("mousemove", function (e) {
      self.tmx = (e.clientX / window.innerWidth - 0.5);
      self.tmy = (e.clientY / window.innerHeight - 0.5);
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; }).observe(canvas);
    }
  }
  Stars.prototype.resize = function () {
    var r = this.c.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(this.w * this.h * this.density);
    n = clamp(n, 60, 420);
    this.pts = [];
    for (var i = 0; i < n; i++) this.pts.push(this.spawn());
  };
  Stars.prototype.spawn = function () {
    return { x: Math.random() * this.w, y: Math.random() * this.h, d: Math.random(), tw: Math.random() * Math.PI * 2 };
  };
  Stars.prototype.frame = function (t) {
    if (!this.visible) return;
    var ctx = this.ctx, w = this.w, h = this.h;
    var rgb = this.colorFrom ? (getComputedStyle(this.colorFrom).getPropertyValue("--star").trim().replace(/\s+/g, "") || starRGB) : starRGB;
    ctx.clearRect(0, 0, w, h);
    this.mx = lerp(this.mx, this.tmx, 0.05); this.my = lerp(this.my, this.tmy, 0.05);
    var i, p;
    for (i = 0; i < this.pts.length; i++) {
      p = this.pts[i];
      var par = 0.3 + p.d * 1.4;
      p.y -= 0.04 * par;
      if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
      var x = p.x - this.mx * 30 * par, y = p.y - this.my * 30 * par;
      var al = (0.12 + p.d * 0.55) * (0.65 + 0.35 * Math.sin(t * 0.0012 + p.tw));
      ctx.fillStyle = "rgba(" + rgb + "," + al + ")";
      var s = 0.5 + p.d * 1.3;
      ctx.fillRect(x, y, s, s);
    }
  };

  var fields = [];
  $$("canvas.stars").forEach(function (c) {
    var host = c.closest(".capacity");
    fields.push(new Stars(c, { density: parseFloat(c.getAttribute("data-density")) || undefined, colorFrom: host }));
  });
  if (fields.length) {
    if (reduce) fields.forEach(function (f) { f.frame(0); });
    else (function loop(t) { fields.forEach(function (f) { f.frame(t); }); requestAnimationFrame(loop); })(0);
  }


  /* ------------------------------------------------------------------
     Living thumbnails — whole screenshots crossfade while the thumbnail
     is near the middle of the screen. The mouse doesn't change them.
     ------------------------------------------------------------------ */
  $$(".live").forEach(function (root) {
    var frames = $$(".live__frame", root), bars = $$(".live__bars i", root);
    var i = 0, timer = 0, inView = false, interval = 3200;
    if (reduce || frames.length < 2 || !("IntersectionObserver" in window)) return;
    root.style.setProperty("--interval", interval + "ms");
    function setBars() {
      bars.forEach(function (b, k) { b.classList.remove("is-on"); b.classList.toggle("is-done", k < i); });
      void bars[i].offsetWidth; bars[i].classList.add("is-on");
    }
    function next() {
      var was = frames[i]; i = (i + 1) % frames.length;
      was.classList.remove("is-active"); if (was.pause) was.pause();
      frames[i].classList.add("is-active"); if (frames[i].play) frames[i].play().catch(function () {});
      setBars();
    }
    function sync() {
      var on = inView;
      if (on === !!timer) return;
      clearInterval(timer); timer = on ? setInterval(next, interval) : 0;
      root.classList.toggle("is-playing", on);
      if (on) setBars();
    }
    new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; sync(); }, { rootMargin: "-28% 0px -28% 0px" }).observe(root);
  });

  function swipe(el, go) {
    var x = null, y = 0;
    el.addEventListener("touchstart", function (e) { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x === null) return;
      var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    });
  }

  /* ------------------------------------------------------------------
     Selected work — pick a pile and its three screenshots travel to the
     table; the set that was there goes back to its own pile.
     ------------------------------------------------------------------ */
  (function prints() {
    var root = $(".prints");
    if (!root) return;
    var items = $$(".prints__item", root), piles = $$(".pile", root), at = 0, anims = [], timer = 0;
    var move = !reduce && !!Element.prototype.animate;
    function stop() {
      clearTimeout(timer);
      anims.forEach(function (a) { a.cancel(); }); anims = [];
      items.forEach(function (it) { it.classList.remove("is-out"); });
    }
    // dir 1: pile to table. dir -1: back to the pile.
    function travel(k, dir) {
      var p = $(".pile__set", piles[k]).getBoundingClientRect();
      $$(".print", items[k]).forEach(function (el, n) {
        var b = el.getBoundingClientRect(), s = 96 / b.width;
        var there = "translate(" + (p.left + p.width / 2 - b.left - b.width / 2) + "px," + (p.top + p.height / 2 - b.top - b.height / 2) + "px) scale(" + s + ") rotate(" + [-5, 4, -1][n] + "deg)";
        var a = [{ transform: there, opacity: dir > 0 ? 1 : 0 }, { transform: "none", opacity: 1 }];
        anims.push(el.animate(dir > 0 ? a : a.reverse(), {
          duration: dir > 0 ? 760 : 420, delay: dir > 0 ? 80 + n * 70 : 0, fill: "both",
          easing: dir > 0 ? "cubic-bezier(.22,1,.36,1)" : "cubic-bezier(.5,0,.75,.4)"
        }));
      });
    }
    function pick(k) {
      k = (k + items.length) % items.length;
      if (k === at) return;
      stop();
      var old = at; at = k;
      items.forEach(function (it, j) { it.classList.toggle("is-on", j === k); });
      $$("[data-pick]", root).forEach(function (b) {
        var on = Number(b.getAttribute("data-pick")) === k;
        b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on));
      });
      if (move) {
        items[old].classList.add("is-out");
        travel(old, -1); travel(k, 1);
        timer = setTimeout(stop, 1100);
      }
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick]");
      if (!b) return;
      pick(Number(b.getAttribute("data-pick")));
      // On a phone the table can be above the screen: bring it back into view.
      var top = $(".prints__items", root).getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top: top - 84, behavior: reduce ? "instant" : "smooth" });
    });
    swipe($(".prints__items", root), function (d) { pick(at + d); });
    // The first set deals itself out when the section arrives.
    if (move && "IntersectionObserver" in window) {
      root.classList.add("is-waiting");
      var io = new IntersectionObserver(function (en) {
        if (!en[en.length - 1].isIntersecting) return;
        io.disconnect(); root.classList.remove("is-waiting");
        if (!anims.length) { travel(at, 1); timer = setTimeout(stop, 1100); }
      }, { threshold: 0.35 });
      io.observe($(".prints__items", root));
    }
  })();

  /* ------------------------------------------------------------------
     Home page projects: the screenshot beside the list follows the row in
     hand. Filtering, or the button under the list, brings out the rest.
     ------------------------------------------------------------------ */
  (function picks() {
    var root = $(".picks");
    if (!root) return;
    var items = $$(".pick", root), shots = $$(".picks__shot", root), all = $(".picks__all", root);
    function show(row) {
      items.forEach(function (el, k) {
        el.classList.toggle("is-on", el === row);
        shots[k].classList.toggle("is-on", el === row);
      });
    }
    function hand(e) { var row = e.target.closest(".pick"); if (row) show(row); }
    root.addEventListener("pointerover", hand);
    root.addEventListener("focusin", hand);
    all.addEventListener("click", function () {
      root.classList.add("is-all");
      // The button is about to go: move on to the first project it revealed.
      var next = $(".pick.is-extra a", root);
      if (next) next.focus({ preventScroll: true });
    });
    document.addEventListener("os:filter", function (e) {
      root.classList.toggle("is-filtered", e.detail);
      show(items.filter(function (el) { return !el.classList.contains("is-hidden"); })[0]);
    });
  })();

  /* ------------------------------------------------------------------
     Zoom — any screenshot on a case page opens full screen. Click again
     (or +) for full size, drag to move around, arrows or swipe for the next.
     ------------------------------------------------------------------ */
  (function zoom() {
    var btns = $$(".zoom");
    if (!btns.length) return;
    if (!window.HTMLDialogElement) { btns.forEach(function (b) { b.hidden = true; }); return; }
    var caps = {}, list = [];
    $$(".case-fig img").forEach(function (m) { caps[m.src] = m.alt; });
    btns.forEach(function (b) {
      $$("img", b.parentNode).forEach(function (m) {
        if (list.some(function (o) { return o.src === m.src; })) return;
        list.push({ src: m.src, cap: caps[m.src] || b.getAttribute("data-cap") || "", w: m.getAttribute("width"), h: m.getAttribute("height") });
      });
    });
    var svg = function (d) { return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var d = document.createElement("dialog");
    d.className = "lightbox"; d.setAttribute("aria-label", "Screenshot");
    d.innerHTML = '<div class="lightbox__view"><img alt=""></div><div class="lightbox__foot"><p aria-live="polite"><span></span> <span class="lightbox__n"></span></p><div class="lightbox__bar">' +
      '<button type="button" data-step="-1" aria-label="Previous screenshot">' + svg("M15 8H2M7 3L2 8l5 5") + '</button>' +
      '<button type="button" data-step="1" aria-label="Next screenshot">' + svg("M1 8h13M9 3l5 5-5 5") + '</button>' +
      '<button type="button" data-size aria-pressed="false" aria-label="Full size">' + svg("M8 2v12M2 8h12") + '</button>' +
      '<button type="button" data-close aria-label="Close">' + svg("M3 3l10 10M13 3L3 13") + '</button></div></div>';
    document.body.appendChild(d);
    var view = $(".lightbox__view", d), img = $("img", view), text = $$("p span", d), sizeBtn = $("[data-size]", d);
    var at = 0, big = false, drag = null, moved = false;

    function size(on, fx, fy) {
      var fit = img.clientWidth; // measured before the size limits come off
      big = on;
      d.classList.toggle("is-big", on); sizeBtn.setAttribute("aria-pressed", String(on));
      if (!on) { img.style.width = ""; return; }
      img.style.width = Math.round(Math.min(Math.max(img.naturalWidth, fit * 1.8), fit * 4)) + "px";
      view.scrollLeft = img.offsetLeft + img.offsetWidth * fx - view.clientWidth / 2;
      view.scrollTop = img.offsetTop + img.offsetHeight * fy - view.clientHeight / 2;
    }
    function show(k) {
      at = (k + list.length) % list.length;
      if (big) size(false);
      var o = list[at];
      img.width = o.w; img.height = o.h; img.src = o.src; img.alt = o.cap;
      text[0].textContent = o.cap; text[1].textContent = (at + 1) + " / " + list.length;
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var m = $(".live__frame.is-active", b.parentNode) || $("img", b.parentNode);
        list.forEach(function (o, k) { if (o.src === m.src) at = k; });
        show(at); d.showModal();
      });
    });
    d.addEventListener("click", function (e) {
      var s = e.target.closest("[data-step]");
      if (s) return show(at + Number(s.getAttribute("data-step")));
      if (e.target.closest("[data-close]")) return d.close();
      if (e.target.closest("[data-size]")) return size(!big, 0.5, 0.5);
      if (moved) { moved = false; return; }
      if (e.target === img) return size(!big, e.offsetX / img.clientWidth, e.offsetY / img.clientHeight);
      if (e.target === view) d.close();
    });
    d.addEventListener("keydown", function (e) {
      if (big) {
        var by = { ArrowRight: [120, 0], ArrowLeft: [-120, 0], ArrowDown: [0, 120], ArrowUp: [0, -120] }[e.key];
        if (by) { e.preventDefault(); view.scrollBy(by[0], by[1]); }
        return;
      }
      if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); }
    });
    img.addEventListener("dragstart", function (e) { e.preventDefault(); });
    view.addEventListener("mousedown", function (e) { moved = false; if (big && e.button === 0) drag = { x: e.clientX, y: e.clientY, l: view.scrollLeft, t: view.scrollTop }; });
    window.addEventListener("mousemove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      view.scrollLeft = drag.l - dx; view.scrollTop = drag.t - dy;
    });
    window.addEventListener("mouseup", function () { drag = null; });
    swipe(view, function (n) { if (!big) show(at + n); });
  })();

  /* ------------------------------------------------------------------
     Industry rows — a floating preview follows the cursor
     ------------------------------------------------------------------ */
  (function peek() {
    var peek = $(".industry__peek");
    if (!peek || !finePointer || reduce) return;
    var img = $("img", peek);
    var x = 0, y = 0, tx = 0, ty = 0, on = false;
    $$(".industry[data-img]").forEach(function (row) {
      row.addEventListener("mouseenter", function () {
        img.src = row.getAttribute("data-img");
        peek.classList.add("is-on"); on = true;
      });
      row.addEventListener("mouseleave", function () { peek.classList.remove("is-on"); on = false; });
    });
    window.addEventListener("mousemove", function (e) { tx = e.clientX + 170; ty = e.clientY; }, { passive: true });
    (function loop() {
      x = lerp(x, tx, 0.14); y = lerp(y, ty, 0.14);
      if (on) peek.style.left = x + "px", peek.style.top = y + "px";
      requestAnimationFrame(loop);
    })();
  })();

  /* ------------------------------------------------------------------
     Testimonials
     ------------------------------------------------------------------ */
  (function quotes() {
    var root = $(".quotes");
    if (!root) return;
    var items = $$(".quote", root);
    var nav = $(".quotes__nav", root);
    var dur = 9000, i = 0, timer;
    var btns = items.map(function (_, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Show testimonial " + (k + 1));
      b.innerHTML = "<i></i>";
      b.style.setProperty("--dur", dur + "ms");
      b.addEventListener("click", function () { show(k); });
      nav.appendChild(b);
      return b;
    });
    function show(k) {
      items[i].classList.remove("is-active"); btns[i].classList.remove("is-active");
      i = k;
      items[i].classList.add("is-active");
      void btns[i].offsetWidth; btns[i].classList.add("is-active");
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(function () { show((i + 1) % items.length); }, dur);
    }
    show(0);
  })();

  /* ------------------------------------------------------------------
     Live clocks: <span data-tz="America/New_York"></span>
     ------------------------------------------------------------------ */
  (function clocks() {
    var els = $$("[data-tz]");
    if (!els.length) return;
    function tick() {
      var now = new Date();
      els.forEach(function (el) {
        var tz = el.getAttribute("data-tz");
        var parts;
        try {
          parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(now).split(":");
        } catch (e) { return; }
        if (el.hasAttribute("data-big")) el.innerHTML = parts[0] + '<span class="colon">:</span>' + parts[1];
        else el.textContent = parts[0] + ":" + parts[1];
      });
    }
    tick();
    setInterval(tick, 15000);
  })();

  /* ------------------------------------------------------------------
     Work filters
     ------------------------------------------------------------------ */
  (function filters() {
    var bar = $(".filters");
    if (!bar) return;
    var items = $$(".work-item, .pick"), buttons = $$("button", bar), status = $("[data-filter-status]", bar);
    var picked = { on: "", sectors: "" };
    function has(it, kind, value) { return !value || it.getAttribute("data-" + kind).split("|").indexOf(value) !== -1; }
    function fits(it, on, sectors) { return has(it, "on", on) && has(it, "sectors", sectors); }
    function refresh() {
      var shown = 0;
      items.forEach(function (it) {
        var ok = fits(it, picked.on, picked.sectors);
        it.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      // Each count says what you would see after pressing that button, so no choice ends on an empty page.
      buttons.forEach(function (b) {
        var kind = b.getAttribute("data-kind"), value = b.getAttribute("data-value"), on = picked[kind] === value;
        var n = items.filter(function (it) {
          return kind === "on" ? fits(it, value, picked.sectors) : fits(it, picked.on, value);
        }).length;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.disabled = !n && !on;
        $("sup", b).textContent = n;
      });
      document.dispatchEvent(new CustomEvent("os:filter", { detail: !!(picked.on || picked.sectors) }));
      return shown;
    }
    // The choice is kept in the address, so Back from a case study returns to the same list.
    var query = new URLSearchParams(location.search);
    var names = { on: "platform", sectors: "industry" };
    Object.keys(names).forEach(function (kind) {
      var want = query.get(names[kind]);
      if (want && buttons.some(function (b) { return b.getAttribute("data-kind") === kind && b.getAttribute("data-value") === want; })) picked[kind] = want;
    });
    if (!refresh()) { picked.on = picked.sectors = ""; refresh(); }
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var kind = b.getAttribute("data-kind");
      picked[kind] = b.getAttribute("data-value");
      var shown = refresh();
      if (status) status.textContent = shown + (shown === 1 ? " project" : " projects");
      if (picked[kind]) query.set(names[kind], picked[kind]); else query.delete(names[kind]);
      try { history.replaceState(history.state, "", location.pathname + (query.toString() ? "?" + query : "") + location.hash); } catch (err) { /* sandboxed previews refuse this */ }
    });
  })();

  /* ------------------------------------------------------------------
     Cursor (mouse only) — a thin ring beside the normal pointer. It snaps
     around links and buttons, and opens into a label over [data-cursor].
     ------------------------------------------------------------------ */
  (function cursor() {
    if (!finePointer || reduce) return;
    var c = document.createElement("div");
    c.className = "cursor";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = "<span></span>";
    var label = c.firstChild;
    document.body.appendChild(c);
    var REST = 30, px = 0, py = 0, seen = false, raf = 0, on = null, mode = "rest", labelW = 0;
    var now = { x: 0, y: 0, w: REST, h: REST, r: REST / 2 }, to = { x: 0, y: 0, w: REST, h: REST, r: REST / 2 };

    function aim() {
      if (mode === "label") { to.w = labelW; to.h = 38; to.x = px + 14 + labelW / 2; to.y = py + 34; to.r = 19; return; }
      if (mode === "snap" && on && on.isConnected) {
        var b = on.getBoundingClientRect(), gap = on.classList.contains("btn") ? 5 : 7;
        var r = parseFloat(getComputedStyle(on).borderTopLeftRadius) || 5;
        to.w = b.width + gap * 2; to.h = b.height + gap * 2;
        to.r = Math.min(r + gap, to.h / 2);
        // Lean a little towards the pointer
        to.x = b.left + b.width / 2 + (px - b.left - b.width / 2) * 0.06;
        to.y = b.top + b.height / 2 + (py - b.top - b.height / 2) * 0.12;
        return;
      }
      var size = mode === "big" ? 52 : REST;
      to.w = to.h = size; to.r = size / 2; to.x = px; to.y = py;
    }
    function loop() {
      aim();
      var k = mode === "rest" || mode === "big" ? 0.28 : 0.24, move = 0;
      Object.keys(to).forEach(function (n) { var d = to[n] - now[n]; now[n] += d * k; move += Math.abs(d); });
      c.style.width = now.w.toFixed(1) + "px"; c.style.height = now.h.toFixed(1) + "px";
      c.style.borderRadius = now.r.toFixed(1) + "px";
      c.style.transform = "translate3d(" + (now.x - now.w / 2).toFixed(1) + "px," + (now.y - now.h / 2).toFixed(1) + "px,0)";
      raf = move > 0.3 ? requestAnimationFrame(loop) : 0;
    }
    function wake() { if (seen && !raf) raf = requestAnimationFrame(loop); }

    window.addEventListener("mousemove", function (e) {
      px = e.clientX; py = e.clientY;
      if (!seen) { now.x = px; now.y = py; seen = true; }
      c.classList.add("is-on"); wake();
    }, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("mousedown", function () { c.classList.add("is-down"); });
    window.addEventListener("mouseup", function () { c.classList.remove("is-down"); });
    doc.addEventListener("mouseleave", function () { c.classList.remove("is-on"); });
    document.addEventListener("mouseover", function (e) {
      if (!e.target.closest) return;
      var t = e.target.closest("[data-cursor]:not(html), a, button, summary"), txt = t && t.getAttribute("data-cursor");
      on = t;
      if (txt) { mode = "label"; label.textContent = txt; labelW = label.offsetWidth + 32; }
      else if (t) { var b = t.getBoundingClientRect(); mode = b.width < 460 && b.height < 90 && !t.hasAttribute("data-member") ? "snap" : "big"; }
      else mode = "rest";
      c.classList.toggle("has-label", mode === "label");
      c.classList.toggle("is-snap", mode === "snap");
      // Dialogs sit in the browser's top layer, above this element.
      c.classList.toggle("is-hidden", !!e.target.closest("dialog, .tweaks, input, textarea"));
      // Match the text colour of wherever we are, so the ring shows on light and dark.
      var area = e.target.closest(".footer, .capacity, section, header, main");
      c.style.color = area ? getComputedStyle(area).color : "";
      wake();
    });
  })();

  /* ------------------------------------------------------------------
     Team cards — a name (or photo) opens that person's dialog
     ------------------------------------------------------------------ */
  (function team() {
    var dialogs = $$("dialog.person");
    if (!dialogs.length || !dialogs[0].showModal) return;
    var openers = $$("[data-member]");
    var at = -1;
    function show(i, step) {
      var next = dialogs[(i + dialogs.length) % dialogs.length];
      if (step) dialogs[at].close();
      next.classList.toggle("is-step", !!step);
      at = dialogs.indexOf(next);
      next.showModal();
      next.scrollTop = 0;
      if (step) { var b = $('[data-step="' + step + '"]', next); b.focus({ preventScroll: true }); }
      else $("h2", next).focus({ preventScroll: true });
    }
    openers.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
    dialogs.forEach(function (d) {
      d.addEventListener("click", function (e) {
        var step = e.target.closest("[data-step]");
        if (step) return show(at + Number(step.getAttribute("data-step")), step.getAttribute("data-step"));
        if (e.target === d || e.target.closest("[data-close]")) d.close();
      });
      d.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1, "1"); }
        if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1, "-1"); }
      });
      d.addEventListener("close", function () { if (!$("dialog[open]") && openers[at]) openers[at].focus({ preventScroll: true }); });
    });
  })();

  /* ------------------------------------------------------------------
     Page transitions — a veil wipes between internal pages
     ------------------------------------------------------------------ */
  (function veil() {
    var v = $(".veil");
    if (!v || reduce) return;
    try {
      if (sessionStorage.getItem("os-veil")) {
        sessionStorage.removeItem("os-veil");
        v.classList.add("is-covering");
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          v.classList.remove("is-covering"); v.classList.add("is-entering");
          setTimeout(function () { v.classList.remove("is-entering"); }, 900);
        }); });
      }
    } catch (e) {}
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || a.hasAttribute("download")) return;
      var norm = function (p) { return p.replace(/index\.html$/, ""); };
      if (norm(url.pathname) === norm(location.pathname) && url.hash) {
        if (url.pathname !== location.pathname) { e.preventDefault(); var t = document.querySelector(url.hash); if (t) t.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", url.hash); }
        return;
      }
      if (/\.(pdf|txt|png|jpe?g|webp|zip)$/i.test(url.pathname)) return;
      e.preventDefault();
      try { sessionStorage.setItem("os-veil", "1"); } catch (err) {}
      v.classList.add("is-leaving");
      setTimeout(function () { location.href = a.href; }, 520);
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) v.classList.remove("is-leaving", "is-covering"); });
  })();
})();
