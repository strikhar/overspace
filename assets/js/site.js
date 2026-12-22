/* ==========================================================================
   Overspace — site.js
   No dependencies. Everything degrades: no JS → readable page,
   prefers-reduced-motion → no warp, no starfield motion, no transitions.
   ========================================================================== */

/* ---- Studio capacity: edit these three lines each month ---- */
window.OVERSPACE = {
  perMonth: 4,               // projects we take on per month
  booked: 4,                 // how many of those are taken right now
  nextOpening: "February 2027", // shown when booked >= perMonth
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
     Starfield — one class, two moods: "drift" (hero, capacity) and "warp"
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
    this.mode = opts.mode || "drift";
    this.density = opts.density || 0.00018;
    this.colorFrom = opts.colorFrom || null; // element whose --star to use
    this.speed = 0; // warp speed, set externally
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
    n = clamp(n, 60, this.mode === "warp" ? 700 : 420);
    this.pts = [];
    for (var i = 0; i < n; i++) this.pts.push(this.spawn(true));
  };
  Stars.prototype.spawn = function (anyZ) {
    if (this.mode === "warp") {
      return { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: anyZ ? Math.random() : 1, pz: null };
    }
    return { x: Math.random() * this.w, y: Math.random() * this.h, d: Math.random(), tw: Math.random() * Math.PI * 2 };
  };
  Stars.prototype.frame = function (t) {
    if (!this.visible) return;
    var ctx = this.ctx, w = this.w, h = this.h;
    var rgb = this.colorFrom ? (getComputedStyle(this.colorFrom).getPropertyValue("--star").trim().replace(/\s+/g, "") || starRGB) : starRGB;
    ctx.clearRect(0, 0, w, h);
    this.mx = lerp(this.mx, this.tmx, 0.05); this.my = lerp(this.my, this.tmy, 0.05);
    var i, p;
    if (this.mode === "warp") {
      var cx = w / 2 + this.mx * 40, cy = h / 2 + this.my * 40, f = Math.max(w, h) * 0.6;
      var v = 0.0012 + this.speed;
      for (i = 0; i < this.pts.length; i++) {
        p = this.pts[i];
        var oz = p.z;
        p.z -= v;
        if (p.z <= 0.02) { this.pts[i] = this.spawn(false); continue; }
        var sx = cx + (p.x / p.z) * f, sy = cy + (p.y / p.z) * f;
        if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) { this.pts[i] = this.spawn(false); continue; }
        var px = cx + (p.x / oz) * f, py = cy + (p.y / oz) * f;
        var a = clamp((1 - p.z) * 1.2, 0, 0.9);
        var size = clamp((1 - p.z) * 2.2, 0.4, 2.4);
        ctx.strokeStyle = "rgba(" + rgb + "," + a + ")";
        ctx.lineWidth = size;
        ctx.beginPath();
        ctx.moveTo(px, py);
        // streak length grows with speed
        var k = 1 + this.speed * 900;
        ctx.lineTo(px + (sx - px) * k, py + (sy - py) * k);
        ctx.stroke();
      }
    } else {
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
    }
  };

  var fields = [];
  $$("canvas.stars").forEach(function (c) {
    var host = c.closest(".capacity");
    fields.push(new Stars(c, { mode: c.getAttribute("data-mode") || "drift", density: parseFloat(c.getAttribute("data-density")) || undefined, colorFrom: host }));
  });
  if (fields.length) {
    if (reduce) fields.forEach(function (f) { f.frame(0); });
    else (function loop(t) { fields.forEach(function (f) { f.frame(t); }); requestAnimationFrame(loop); })(0);
  }


  /* ------------------------------------------------------------------
     Living thumbnails — frames crossfade with a slow drift.
     data-live="view"   plays while in the middle of the viewport
     data-live="manual" played by someone else (the warp)
     data-live="reel"   always plays while on screen; updates a caption
     Hover (desktop) scrubs through frames with the pointer.
     ------------------------------------------------------------------ */
  var lives = [];
  (function living() {
    var drifts = [[-1.2, 1], [1.2, -0.8], [0.8, 1.2], [-0.8, -1]];
    $$(".live").forEach(function (root, n) {
      var frames = $$(".live__frame", root);
      var bars = $$(".live__bars i", root);
      var mode = root.getAttribute("data-live") || "view";
      var interval = mode === "reel" ? 3600 : 2600;
      root.style.setProperty("--interval", interval + "ms");
      root.style.setProperty("--drift", (interval * 2.4) + "ms");
      var i = 0, timer = null, playing = false, inView = false, hovering = false;
      var reelLink = mode === "reel" ? root : null;
      var title = $(".reel__title", root), sub = $(".reel__sub", root);

      function setBars() {
        bars.forEach(function (b, k) {
          b.classList.toggle("is-on", false);
          b.classList.toggle("is-done", k < i);
        });
        if (bars[i]) { void bars[i].offsetWidth; bars[i].classList.add("is-on"); }
      }
      function show(k) {
        var prev = frames[i];
        i = (k + frames.length) % frames.length;
        var f = frames[i];
        var d = drifts[(i + n) % drifts.length];
        f.style.setProperty("--dx", d[0] + "%"); f.style.setProperty("--dy", d[1] + "%");
        if (prev && prev !== f) { prev.classList.toggle("is-active", false); if (prev.tagName === "VIDEO") prev.pause(); }
        f.classList.toggle("is-active", false); void f.offsetWidth; f.classList.add("is-active");
        if (f.tagName === "VIDEO") { try { f.currentTime = 0; f.play(); } catch (e) {} }
        setBars();
        if (reelLink) {
          reelLink.classList.add("is-swapping");
          setTimeout(function () {
            if (title) title.textContent = f.getAttribute("data-caption") || "";
            if (sub) sub.textContent = f.getAttribute("data-sub") || "";
            if (f.getAttribute("data-href")) reelLink.setAttribute("href", f.getAttribute("data-href"));
            reelLink.classList.toggle("is-swapping", false);
          }, 300);
        }
      }
      function tick() { show(i + 1); }
      function play() {
        if (playing || reduce || frames.length < 2) return;
        playing = true; root.classList.add("is-playing");
        setBars();
        timer = setInterval(tick, interval);
      }
      function stop() {
        playing = false; clearInterval(timer); root.classList.toggle("is-playing", false);
      }
      function sync() { if ((inView || mode === "manual-on") && !hovering) play(); else stop(); }

      if ((mode === "view" || mode === "reel") && "IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); },
          mode === "reel" ? { threshold: 0.25 } : { rootMargin: "-28% 0px -28% 0px", threshold: 0 }).observe(root);
      }

      if (finePointer && frames.length > 1) {
        root.addEventListener("mouseenter", function () { hovering = true; stop(); root.classList.add("is-scrubbing"); });
        root.addEventListener("mousemove", function (e) {
          var r = root.getBoundingClientRect();
          var k = clamp(Math.floor(((e.clientX - r.left) / r.width) * frames.length), 0, frames.length - 1);
          if (k !== i) show(k);
        });
        root.addEventListener("mouseleave", function () { hovering = false; root.classList.toggle("is-scrubbing", false); sync(); });
      }

      var api = { el: root, setActive: function (on) { mode = on ? "manual-on" : "manual"; sync(); } };
      root._live = api;
      lives.push(api);
      if (frames[0]) { frames[0].style.setProperty("--dx", "-1%"); }
    });
  })();

  /* ------------------------------------------------------------------
     The Warp — scroll drives a camera through a field of case cards
     ------------------------------------------------------------------ */
  (function warp() {
    var root = $(".warp");
    if (!root) return;
    var cards = $$(".warp__card", root);
    var n = cards.length;
    root.style.setProperty("--count", n);
    var supports3D = window.CSS && CSS.supports && CSS.supports("transform-style", "preserve-3d");
    if (reduce || !supports3D) { root.classList.add("warp--flat"); return; }

    var field = null;
    fields.forEach(function (f) { if (f.mode === "warp" && root.contains(f.c)) field = f; });
    var counter = $(".warp__counter b", root);
    var industry = $(".warp__industry span", root);
    var bar = $(".warp__progress", root);
    var title = $(".warp__title", root);
    var GAP = 1300;
    var cam = -GAP, target = -GAP, lastCam = cam, active = -1;
    var layout = [];

    function computeLayout() {
      var mobile = window.innerWidth < 760;
      var spread = mobile ? 0.03 : 0.11;
      layout = cards.map(function (c, i) {
        var side = i % 2 === 0 ? -1 : 1;
        var jitter = ((i * 37) % 10) / 10 - 0.5; // deterministic variety
        return {
          side: side,
          x: side * window.innerWidth * (spread + jitter * 0.03),
          y: mobile ? -window.innerHeight * 0.02 : jitter * window.innerHeight * 0.06,
          ry: side * 8,
          rz: jitter * 3,
        };
      });
    }
    computeLayout();
    window.addEventListener("resize", computeLayout);

    // Dwell: the camera rests on each card, then sweeps to the next one.
    function dwell(t) {
      var f = Math.floor(t), x = t - f;
      var a = 0.45, b = 0.95; // rest for the first 45% of each step
      var y = x < a ? 0 : x > b ? 1 : (x - a) / (b - a);
      y = y * y * (3 - 2 * y); // smoothstep
      return f + y;
    }

    function measure() {
      var r = root.getBoundingClientRect();
      var span = root.offsetHeight - window.innerHeight;
      var p = clamp(-r.top / Math.max(1, span), 0, 1);
      var t = -0.55 + p * (n - 1 + 1.0);
      target = dwell(t) * GAP;
      if (bar) bar.style.setProperty("--p", p.toFixed(4));
      return p;
    }
    window.addEventListener("scroll", measure, { passive: true });
    measure();
    cam = target;

    function render() {
      cam = lerp(cam, target, 0.09);
      var vel = cam - lastCam; lastCam = cam;
      if (field) field.speed = clamp(Math.abs(vel) * 0.000014, 0, 0.022);
      for (var i = 0; i < n; i++) {
        var z = -i * GAP + cam;
        var L = layout[i];
        var o;
        if (z < -4600) o = 0;
        else if (z < -2600) o = (z + 4600) / 2000;
        else if (z < 200) o = 1;
        else if (z < 650) o = 1 - (z - 200) / 450;
        else o = 0;
        var el = cards[i];
        if (o <= 0) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
        } else {
          el.style.visibility = "visible";
          var near = clamp(z / 650, 0, 1);       // 0 at focus → 1 when flying past
          var far = clamp(-z / GAP, 0, 3);       // how many steps away
          var x = L.x * (1 + far * 0.6) + L.side * near * near * window.innerWidth * 0.55;
          el.style.transform =
            "translate3d(" + x.toFixed(1) + "px," + L.y.toFixed(1) + "px," + z.toFixed(1) + "px)" +
            " rotateY(" + (L.ry * Math.min(far, 1) + L.side * near * 18).toFixed(2) + "deg) rotateZ(" + (L.rz * (1 - near)).toFixed(2) + "deg)";
          el.style.opacity = o.toFixed(3);
        }
        el.style.pointerEvents = z > -500 && z < 200 ? "auto" : "none";
      }
      var a = clamp(Math.round(cam / GAP), 0, n - 1);
      if (a !== active) {
        if (active >= 0) { var pl = $(".live", cards[active]); if (pl && pl._live) pl._live.setActive(false); }
        active = a;
        var nl = $(".live", cards[active]); if (nl && nl._live) nl._live.setActive(true);
        if (counter) counter.textContent = String(active + 1).padStart(2, "0");
        if (industry) {
          industry.style.opacity = 0; industry.style.transform = "translateY(8px)";
          var label = cards[active].getAttribute("data-industry") || "";
          setTimeout(function () { industry.textContent = label; industry.style.opacity = 1; industry.style.transform = "none"; }, 180);
        }
      }
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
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
    var items = $$(".work-item");
    $$("button", bar).forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        $$("button", bar).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        items.forEach(function (it) {
          var tags = (it.getAttribute("data-tags") || "").split("|");
          it.classList.toggle("is-hidden", f !== "all" && tags.indexOf(f) === -1);
        });
      });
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
