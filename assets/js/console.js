/* ==========================================================================
   Overspace — console.js
   The "console" header (status, world, sound, day/night) and the Orbit hero.
   Pick a world: its real surface gravity sets how the site moves, its colour
   becomes the accent, and the soundtrack is generated live for it (Web Audio,
   no audio files). Sound never starts without a click.
   Choices are shared with tweaks.js through localStorage("os-tweaks-2").
   ========================================================================== */
(function () {
  "use strict";
  var doc = document.documentElement;
  var KEY = "os-tweaks-2";
  var TAU = Math.PI * 2;
  var reduceMQ = matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // g = surface gravity in m/s². root (Hz) and scale (semitones) drive the soundtrack.
  var WORLDS = {
    moon:    { name: "Moon",    g: 1.62,  root: 174.61, scale: [0, 2, 4, 7, 9, 14] },
    mars:    { name: "Mars",    g: 3.71,  root: 146.83, scale: [0, 3, 5, 7, 10, 15] },
    earth:   { name: "Earth",   g: 9.81,  root: 130.81, scale: [0, 4, 7, 9, 11, 14] },
    saturn:  { name: "Saturn",  g: 10.44, root: 110.0,  scale: [0, 2, 5, 7, 9, 12] },
    neptune: { name: "Neptune", g: 11.15, root: 98.0,   scale: [0, 2, 3, 7, 8, 14] },
    jupiter: { name: "Jupiter", g: 24.79, root: 73.42,  scale: [0, 3, 7, 10, 12, 15] }
  };
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(k, v) {
    var s = read(); s[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    window.dispatchEvent(new CustomEvent("os:save", { detail: s }));
  }
  function worldKey() { var w = doc.getAttribute("data-world"); return WORLDS[w] ? w : "mars"; }

  /* ------------------------------------------------------------------
     Soundtrack — a slow pad and sparse bells, tuned to the world
     ------------------------------------------------------------------ */
  var sound = (function () {
    var ctx, master, wet, filter, analyser, pads = [], padTimer, bellTimer, on = false;
    function setup() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0;
      analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.85;
      filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900;
      wet = ctx.createConvolver();
      var len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var d = buf.getChannelData(c);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      }
      wet.buffer = buf;
      var wetGain = ctx.createGain(); wetGain.gain.value = 0.5;
      filter.connect(master); filter.connect(wet); wet.connect(wetGain); wetGain.connect(master);
      master.connect(analyser); analyser.connect(ctx.destination);
    }
    function hz(w, step) { return w.root * Math.pow(2, step / 12); }
    function pad(w) {
      var t = ctx.currentTime;
      pads.forEach(function (p) {
        p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0, t, 1.4);
        p.o.forEach(function (o) { o.stop(t + 8); });
      });
      pads = [];
      var base = Math.floor(Math.random() * 3);
      [0, base + 1, base + 3].forEach(function (n) {
        var g = ctx.createGain(); g.gain.value = 0; g.connect(filter);
        var o = [-5, 5].map(function (cents) {
          var osc = ctx.createOscillator();
          osc.type = "triangle"; osc.frequency.value = hz(w, w.scale[n % w.scale.length]); osc.detune.value = cents;
          osc.connect(g); osc.start(t); return osc;
        });
        g.gain.setTargetAtTime(0.055, t, 2.2);
        pads.push({ g: g, o: o });
      });
      filter.frequency.setTargetAtTime(500 + Math.random() * 900, t, 4);
    }
    function bell(w) {
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = hz(w, w.scale[Math.floor(Math.random() * w.scale.length)] + 24);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
      o.connect(g); g.connect(master); g.connect(wet); o.start(t); o.stop(t + 3.1);
    }
    function clear() { clearTimeout(padTimer); clearTimeout(bellTimer); }
    function schedule() {
      clear();
      var w = WORLDS[worldKey()];
      (function nextPad() { pad(w); padTimer = setTimeout(nextPad, 11000); })();
      (function nextBell() { bellTimer = setTimeout(function () { bell(w); nextBell(); }, 900 + Math.random() * 3200); })();
    }
    function changed() {
      doc.classList.toggle("is-sounding", on);
      window.dispatchEvent(new Event("os:sound"));
    }
    return {
      isOn: function () { return on; },
      levels: function (out) { if (analyser) analyser.getByteFrequencyData(out); },
      start: function () {
        if (on) return;
        if (!ctx) setup();
        ctx.resume(); on = true; schedule();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.8);
        try { sessionStorage.setItem("os-sound", "1"); } catch (e) {}
        changed();
      },
      stop: function () {
        if (!on) return;
        on = false; clear();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
        setTimeout(function () { if (!on) ctx.suspend(); }, 1500);
        try { sessionStorage.removeItem("os-sound"); } catch (e) {}
        changed();
      },
      retune: function () { if (on) schedule(); },
      hide: function (hidden) {
        if (!ctx || !on) return;
        if (hidden) { clear(); ctx.suspend(); } else { ctx.resume(); schedule(); }
      }
    };
  })();
  document.addEventListener("visibilitychange", function () { sound.hide(document.hidden); });

  /* ------------------------------------------------------------------
     Console header
     ------------------------------------------------------------------ */
  var root = $(".console");
  if (!root) return;
  var visible = function () { return getComputedStyle(root).display !== "none"; };

  function setTab(name) {
    root.setAttribute("data-tab", name);
    $$("[data-tab-btn]", root).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-tab-btn") === name)); });
    $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== name; });
  }
  function syncWorld() {
    var k = worldKey(), w = WORLDS[k];
    $$("[data-world-btn]", root).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-world-btn") === k)); });
    $$("[data-world-name]").forEach(function (e) { e.textContent = w.name; });
    $$("[data-world-g]").forEach(function (e) { e.textContent = w.g.toFixed(2) + " m/s²"; });
  }
  function syncSound() {
    var b = $("[data-play]", root), on = sound.isOn();
    b.setAttribute("aria-label", on ? "Pause sound" : "Play sound");
    b.classList.toggle("is-on", on);
    if (on) meter();
  }
  function syncTheme() {
    $("[data-theme-btn]", root).setAttribute("aria-label", doc.classList.contains("is-dark") ? "Switch to day" : "Switch to night");
  }

  var bars = $$(".console__meter i", root), lv = new Uint8Array(256), metering = false;
  function meter() {
    if (metering || reduceMQ.matches) return;
    metering = true;
    (function tick() {
      if (!sound.isOn()) { metering = false; bars.forEach(function (b) { b.style.transform = ""; }); return; }
      sound.levels(lv);
      bars.forEach(function (b, i) { b.style.transform = "scaleY(" + (0.12 + lv[i + 1] / 255 * 0.88).toFixed(3) + ")"; });
      requestAnimationFrame(tick);
    })();
  }

  root.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var tab = b.getAttribute("data-tab-btn"), w = b.getAttribute("data-world-btn");
    if (tab) {
      var was = root.getAttribute("data-tab");
      setTab(was === tab ? "status" : tab);
      if (tab === "sound" && was !== tab) sound.start(); // opening the player is the "play" click
    } else if (w) {
      doc.setAttribute("data-world", w); save("world", w);
    } else if (b.hasAttribute("data-play")) {
      if (sound.isOn()) sound.stop(); else sound.start();
    } else if (b.hasAttribute("data-theme-btn")) {
      var next = doc.classList.contains("is-dark") ? "light" : "dark";
      doc.setAttribute("data-theme", next); doc.classList.toggle("is-dark", next === "dark"); save("theme", next);
    }
  });
  window.addEventListener("os:sound", syncSound);

  // One observer keeps everything in step, whoever changed the attribute (header or tweaks panel).
  var lastWorld = worldKey();
  new MutationObserver(function () {
    syncTheme();
    if (worldKey() !== lastWorld) { lastWorld = worldKey(); syncWorld(); sound.retune(); }
    if (sound.isOn() && !visible()) sound.stop();
  }).observe(doc, { attributes: true, attributeFilter: ["data-world", "data-theme", "data-v", "data-head", "class"] });
  setTab("status"); syncWorld(); syncTheme();

  // Keep the sound going from page to page. Browsers may hold it until the next click or key.
  try {
    if (sessionStorage.getItem("os-sound") && visible()) {
      var resume = function () {
        removeEventListener("pointerdown", resume); removeEventListener("keydown", resume);
        if (sessionStorage.getItem("os-sound")) sound.start();
      };
      if (navigator.userActivation && navigator.userActivation.hasBeenActive) resume();
      else { addEventListener("pointerdown", resume); addEventListener("keydown", resume); }
    }
  } catch (e) {}

  // Page change opens from where you clicked (see .veil in orbit.css)
  document.addEventListener("click", function (e) {
    if (e.clientX || e.clientY) { doc.style.setProperty("--vx", e.clientX + "px"); doc.style.setProperty("--vy", e.clientY + "px"); }
  }, true);

  /* ------------------------------------------------------------------
     Orbit hero — a dotted planet with the case studies in orbit
     ------------------------------------------------------------------ */
  (function orbit() {
    var stage = $(".orbit");
    if (!stage) return;
    var canvas = $("canvas", stage), ctx = canvas.getContext("2d");
    var cards = $$(".orbit__card", stage), n = cards.length;
    var cap = $(".orbit__caption", stage), capT = $(".orbit__title", stage), capS = $(".orbit__sub", stage);
    var N = 3600, P = [], RING = [];
    var W = 0, H = 0, R = 0, rx = 0, ry = 0, cy = 0;
    var spin = 0, ang = Math.PI / 2, vel = 0, front = -1, onscreen = true, running = false;
    var hover = -1, goal = null, drag = null, dragged = false;
    var mx = 0, my = 0, tmx = 0, tmy = 0, pull = 0, tpull = 0;
    var from = null, to = null, morph = 1, ringA = 0, lastT = 0, drawn = null;
    var ink = "0,0,0", sig = "255,77,28", bg = "#fff";

    /* Rough coastlines (lon, lat, …), enough to read as Earth in dots */
    var LAND = [
      [-168,66,-140,70,-95,72,-80,68,-60,52,-67,44,-81,31,-81,25,-97,26,-97,18,-88,16,-83,9,-78,8,-95,16,-106,22,-117,33,-124,42,-125,49,-150,60],
      [-78,8,-60,9,-50,0,-35,-7,-40,-22,-58,-38,-66,-55,-74,-50,-70,-18,-81,-5],
      [-17,15,-6,35,10,37,32,31,43,12,51,11,40,-15,33,-27,20,-35,12,-17,9,4,-8,5],
      [-9,37,-1,44,8,54,6,62,25,71,60,69,100,77,140,73,178,68,160,60,142,59,140,50,127,38,121,30,109,19,103,2,98,10,90,22,80,8,73,20,57,25,43,13,35,31,27,37,15,40],
      [114,-22,122,-17,131,-12,136,-12,142,-11,153,-26,149,-38,131,-32,115,-34],
      [-55,82,-20,80,-22,70,-43,60,-54,68],
      [96,5,118,6,150,-6,140,-9,106,-7]
    ];
    function inside(poly, x, y) {
      var c = false;
      for (var i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) {
        var xi = poly[i], yi = poly[i + 1], xj = poly[j], yj = poly[j + 1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
      }
      return c;
    }
    function noise(p, f) {
      return (Math.sin(p.x * f + 1.3) * Math.sin(p.y * f * 1.2 + 2.1) + Math.sin(p.z * f * 1.1 + p.x * 2.3) * Math.sin(p.y * f * 0.7 + p.z * 3.1)) / 2;
    }
    function spot(lat, lon, a, b, w, h) { var dx = (lon - b) / w, dy = (lat - a) / h; return dx * dx + dy * dy < 1; }
    var CRATERS = [];
    for (var ci = 0; ci < 16; ci++) {
      var cz = 1 - (ci + 0.5) / 8, cr = Math.sqrt(1 - cz * cz);
      CRATERS.push([Math.cos(ci * 2.4) * cr, cz, Math.sin(ci * 2.4) * cr, 0.1 + (ci * 7 % 5) * 0.045]);
    }

    // Each dot gets a strength (0–1) and a colour (0 ink, 1 accent)
    var SURFACE = {
      moon: function (p) {
        for (var i = 0; i < CRATERS.length; i++) {
          var c = CRATERS[i], d = Math.hypot(p.x - c[0], p.y - c[1], p.z - c[2]);
          if (d < c[3]) return [0.1, 0];
          if (d < c[3] + 0.06) return [1, 0];
        }
        return [0.4 + noise(p, 3) * 0.3, 0];
      },
      mars: function (p, lat) {
        if (lat > 72 || lat < -78) return [0.12, 0];
        var v = noise(p, 3.4);
        return v > 0.1 ? [0.95, 1] : [0.42 + v * 0.3, 1];
      },
      earth: function (p, lat, lon) {
        if (lat < -72) return [0.6, 0];
        for (var i = 0; i < LAND.length; i++) if (inside(LAND[i], lon, lat)) return [1, 1];
        return [0.14, 0];
      },
      saturn: function (p, lat) { return [0.45 + 0.35 * Math.sin(lat * 0.24), Math.sin(lat * 0.12) > 0.4 ? 1 : 0]; },
      neptune: function (p, lat, lon) {
        if (spot(lat, lon, -20, 20, 26, 11)) return [0.05, 1];
        return [0.6 + 0.25 * Math.sin(lat * 0.1 + noise(p, 2)), 1];
      },
      jupiter: function (p, lat, lon) {
        if (spot(lat, lon, -22, 40, 20, 10)) return [1, 1];
        return Math.sin(lat * 0.21 + noise(p, 5) * 0.5) > 0.15 ? [0.95, lat > 0 ? 1 : 0] : [0.22, 0];
      }
    };
    for (var i = 0; i < N; i++) {
      var y0 = 1 - (i + 0.5) / N * 2, r0 = Math.sqrt(1 - y0 * y0), a0 = i * 2.399963;
      P.push({ x: Math.cos(a0) * r0, y: y0, z: Math.sin(a0) * r0, r: Math.random() });
    }
    for (i = 0; i < 1500; i++) RING.push({ a: Math.random() * TAU, d: Math.random() < 0.3 ? 1.3 + Math.random() * 0.2 : 1.56 + Math.random() * 0.4 });

    function surface(k) {
      var f = SURFACE[k], out = new Float32Array(N * 2);
      P.forEach(function (p, j) {
        var s = f(p, Math.asin(p.y) * 360 / TAU, Math.atan2(p.x, p.z) * 360 / TAU);
        out[j * 2] = Math.max(0.05, Math.min(1, s[0])); out[j * 2 + 1] = s[1];
      });
      return out;
    }
    function rgb(v) { // #rrggbb → "r,g,b"
      v = v.trim();
      return [1, 3, 5].map(function (o) { return parseInt(v.slice(o, o + 2), 16) || 0; }).join(",");
    }
    function colours() {
      var c = getComputedStyle(doc);
      ink = rgb(c.getPropertyValue("--ink")); sig = rgb(c.getPropertyValue("--signal")); bg = c.getPropertyValue("--bg").trim();
    }
    function size() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (!r.width) { W = 0; return false; }
      if (r.width !== W || r.height !== H) {
        W = r.width; H = r.height;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      var small = W < 760;
      R = Math.min(H * 0.3, W * (small ? 0.31 : 0.19));
      rx = small ? W * 0.66 : Math.min(W * 0.4, 760); ry = H * 0.17;
      cy = H * (small ? 0.42 : 0.47);
      return true;
    }

    function drawRing(cx, dot, inFront) {
      if (ringA < 0.02) return;
      ctx.fillStyle = "rgba(" + ink + "," + (0.6 * ringA).toFixed(3) + ")";
      for (var k = 0; k < RING.length; k++) {
        var o = RING[k], an = o.a + spin * 0.7, z = Math.sin(an) * o.d;
        if ((z > 0) !== inFront) continue;
        var x = Math.cos(an) * o.d, y = z * 0.3;
        ctx.fillRect(cx + (x * 0.97 - y * 0.24) * R, cy + (y * 0.97 + x * 0.24) * R, dot * 0.8, dot * 0.8);
      }
    }
    function drawPlanet() {
      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, ct = Math.cos(0.32), st = Math.sin(0.32), cs = Math.cos(spin), ss = Math.sin(spin);
      var e = morph * morph * (3 - 2 * morph), burst = Math.sin(Math.PI * morph) * 0.22;
      var dot = Math.max(1.1, R / 125), reach = R * 0.85;
      drawRing(cx, dot, false);
      // Solid disc first, so cards pass behind the planet
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, R * 0.995, 0, TAU); ctx.fill();
      for (var j = 0; j < N; j++) {
        var p = P[j], x = p.x * cs + p.z * ss, z0 = p.z * cs - p.x * ss;
        var z = p.y * st + z0 * ct;
        if (z < 0) continue;
        var y = p.y * ct - z0 * st;
        var s = from[j * 2] + (to[j * 2] - from[j * 2]) * e;
        var accent = (e < 0.5 ? from : to)[j * 2 + 1];
        var m = R * (1 + burst * p.r), sx = cx + x * m, sy = cy - y * m;
        if (pull > 0.01) { // your pointer has mass: nearby dots fall towards it
          var dx = mx - sx, dy = my - sy, d = Math.sqrt(dx * dx + dy * dy);
          if (d < reach) { var f = 1 - d / reach; f = f * f * pull; sx += dx * f; sy += dy * f; }
        }
        var sz = dot * (0.7 + s * 1.15);
        ctx.fillStyle = "rgba(" + (accent ? sig : ink) + "," + ((0.18 + s * 0.82) * Math.min(1, 0.25 + z * 1.3)).toFixed(2) + ")";
        ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
      }
      drawRing(cx, dot, true);
    }

    function setCaption(k) {
      front = k; cap.classList.add("is-swapping");
      setTimeout(function () {
        capT.textContent = cards[front].getAttribute("data-name");
        capS.textContent = cards[front].getAttribute("data-title");
        cap.classList.remove("is-swapping");
      }, reduceMQ.matches ? 0 : 160);
    }
    function drawCards() {
      var best = -2, bi = 0;
      for (var k = 0; k < n; k++) {
        var a = ang + k / n * TAU, d = Math.sin(a), x = Math.cos(a) * rx, y = d * ry - Math.cos(a) * H * 0.05;
        var sc = (0.5 + (d + 1) * 0.27) * (k === hover ? 1.06 : 1);
        cards[k].style.transform = "translate3d(" + (W / 2 + x).toFixed(1) + "px," + (cy + y).toFixed(1) + "px,0) translate(-50%,-50%) scale(" + sc.toFixed(4) + ")";
        cards[k].style.zIndex = d > 0 ? 10 + Math.round(d * 10) : 1 + Math.round((d + 1) * 3);
        if (d > best) { best = d; bi = k; }
      }
      var show = hover >= 0 ? hover : bi;
      if (show !== front) setCaption(show);
    }

    function frame(t) {
      if (!onscreen || !W) { running = false; return; }
      var dt = lastT ? Math.min(50, t - lastT) / 16.67 : 1; lastT = t;
      var g = WORLDS[worldKey()].g, still = reduceMQ.matches;
      if (goal !== null) {
        var diff = Math.atan2(Math.sin(goal - ang), Math.cos(goal - ang));
        ang += still ? diff : diff * Math.min(1, 0.09 * dt); vel = 0;
        if (Math.abs(diff) < 0.004) goal = null;
      } else if (!drag && !still) {
        // Light worlds coast for a long time; heavy ones stop almost at once.
        var cruise = hover >= 0 ? 0 : 0.0016;
        vel += (cruise - vel) * (1 - Math.pow(1 - Math.min(0.2, 0.006 + g * 0.0045), dt));
        ang += vel * dt;
      }
      if (!still) spin += (0.0022 + Math.abs(vel) * 0.25) * dt;
      morph = still ? 1 : Math.min(1, morph + 0.017 * dt);
      ringA += ((worldKey() === "saturn" ? 1 : 0) - ringA) * (still ? 1 : Math.min(1, 0.06 * dt));
      mx += (tmx - mx) * Math.min(1, 0.14 * dt); my += (tmy - my) * Math.min(1, 0.14 * dt);
      pull += ((still ? 0 : tpull * (0.22 + Math.min(g, 25) / 25 * 0.5)) - pull) * Math.min(1, 0.08 * dt);
      drawPlanet(); drawCards();
      // With reduced motion there is no loop: it only answers to input.
      if (still && goal === null) { running = false; return; }
      requestAnimationFrame(frame);
    }
    function kick() { if (!running && W && to) { running = true; lastT = 0; requestAnimationFrame(frame); } }

    function refresh() {
      if (!size()) return;
      colours();
      if (drawn !== worldKey()) {
        drawn = worldKey();
        var next = surface(drawn);
        morph = to ? 0 : 1; from = to || next; to = next;
      }
      kick();
    }

    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect(); tmx = e.clientX - r.left; tmy = e.clientY - r.top;
      if (e.pointerType === "mouse") { if (!tpull) { mx = tmx; my = tmy; } tpull = 1; }
      if (!drag) return;
      var dx = e.clientX - drag.x; drag.moved += Math.abs(dx); drag.x = e.clientX;
      vel = -dx / rx; ang += vel; kick();
      if (drag.moved > 6 && !drag.captured) {
        drag.captured = true; hover = -1; stage.classList.add("is-dragging");
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
    });
    stage.addEventListener("pointerleave", function () { tpull = 0; });
    stage.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, moved: 0 }; goal = null; });
    function drop() {
      if (!drag) return;
      dragged = drag.moved > 6; drag = null; stage.classList.remove("is-dragging");
      setTimeout(function () { dragged = false; }, 60); kick();
    }
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    stage.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
    cards.forEach(function (c, k) {
      c.addEventListener("mouseenter", function () { if (!drag) { hover = k; kick(); } });
      c.addEventListener("mouseleave", function () { hover = -1; kick(); });
      c.addEventListener("focus", function () { if (c.matches(":focus-visible")) { goal = Math.PI / 2 - k / n * TAU; kick(); } });
    });

    new IntersectionObserver(function (en) { onscreen = en[en.length - 1].isIntersecting; if (onscreen) refresh(); }).observe(stage);
    new ResizeObserver(refresh).observe(stage);
    new MutationObserver(refresh).observe(doc, { attributes: true, attributeFilter: ["data-world", "data-theme", "data-v", "class"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refresh);
    reduceMQ.addEventListener("change", kick);
  })();
})();
