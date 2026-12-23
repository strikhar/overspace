/* ==========================================================================
   Overspace — tweaks.js
   A small panel for comparing design versions on the real pages.
   Shows on localhost, or anywhere with ?tweaks (remembered until "Hide").
   Settings live in localStorage("os-tweaks-2") and as data-* on <html>;
   the inline script in <head> applies them before first paint.
   URL params override, e.g. ?v=bold&edge=wide&theme=dark
   ========================================================================== */
(function () {
  "use strict";
  var KEY = "os-tweaks-2";
  var doc = document.documentElement;

  var GROUPS = [
    { key: "work", label: "Projects", def: "list", opts: [["list", "List"], ["map", "Map"], ["grid", "Grid"], ["piles", "Piles"], ["now", "Live today"]],
      note: { list: "Every project, industry and platform readable at once. Point at a row to see it.",
              map: "All 19 projects, placed by industry and platform.",
              grid: "Nine cards, with the industry and platform above each screenshot.",
              piles: "Today's piles, with labels on every one.",
              now: "What's on overspace.co now, to compare." } },
    { key: "lead", label: "Big text", opts: [["", "Project"], ["industry", "Industry"]] },
    { key: "plat", label: "Platform", opts: [["", "Icon + word"], ["full", "Full detail"], ["icon", "Icon only"]] },
    { key: "v", label: "Version", def: "bold", opts: [["bold", "Bold"], ["calm", "Calm"], ["warm", "Warm"], ["orbit", "Orbit"], ["base", "Original"]],
      note: { base: "The first redesign: Newsreader Light, centred hero, starfield.",
              calm: "After COLLINS: serif 72px, tracking −2%, wide 98px margins, 0.7–0.8s ease-out.",
              bold: "After Büro: grotesk, tracking −6.5%, near full-bleed, giant footer word, 0.3–0.4s.",
              warm: "After OFF+BRAND: warm grey, caps grotesk that scales with the screen, 1.2s reveals, drifting orb.",
              orbit: "Header idea from Mother Design, made ours: hairline grid, cases orbiting a dotted planet, pick a gravity, live soundtrack." } },
    { key: "frame", label: "Black edge", opts: [["", "On"], ["off", "Off"]] },
    { key: "cursor", label: "Cursor", opts: [["", "Snap ring"], ["label", "Only \u201cView case\u201d"]] },
    { key: "head", label: "Header", opts: [["", "Version"], ["classic", "Classic"], ["console", "Console"]] },
    { key: "world", label: "Gravity", opts: [["", "Version"], ["moon", "Moon"], ["mars", "Mars"], ["earth", "Earth"], ["saturn", "Saturn"], ["neptune", "Neptune"], ["jupiter", "Jupiter"]] },
    { key: "edge", label: "Page edges", opts: [["", "Version"], ["tight", "Tight"], ["wide", "Wide"]] },
    { key: "motion", label: "Motion", opts: [["", "Version"], ["subtle", "Subtle"], ["expressive", "Expressive"]] },
    { key: "hero", label: "Hero", opts: [["", "Version"], ["center", "Centred"], ["left", "Left"]] },
    { key: "stars", label: "Starfield", opts: [["", "Version"], ["on", "On"], ["off", "Off"]] },
    { key: "theme", label: "Theme", opts: [["", "Device"], ["light", "Light"], ["dark", "Dark"]] },
  ];

  // A review copy of the site can ask for the panel, and for only some rows of it.
  var preview = window.OS_PREVIEW;
  if (preview) GROUPS = GROUPS.filter(function (g) { return preview.indexOf(g.key) > -1; });

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  var state = read();
  if (preview && state.min === undefined && matchMedia("(max-width: 600px)").matches) state.min = true;
  var params = new URLSearchParams(location.search);
  if (params.has("tweaks")) { state.show = params.get("tweaks") !== "0"; write(state); }
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (!(preview || state.show || (local && state.show !== false))) return;

  function apply() {
    GROUPS.forEach(function (g) {
      var v = state[g.key] || (g.def || "");
      if (v && !(g.key === "v" && v === "base")) doc.setAttribute("data-" + g.key, v);
      else doc.removeAttribute("data-" + g.key);
    });
    var dark = state.theme === "dark" || (state.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    doc.classList.toggle("is-dark", dark);
  }

  function build() {
    var el = document.createElement("aside");
    el.className = "tweaks" + (preview ? " tweaks--bar" : "") + (state.min ? " is-min" : "");
    el.setAttribute("aria-label", "Design tweaks");
    var html = '<div class="tweaks__head" role="button" tabindex="0" aria-expanded="' + !state.min + '"><b>Tweaks</b><span>' + (state.min ? "show" : "hide") + "</span></div><div class=\"tweaks__body\">";
    GROUPS.forEach(function (g) {
      html += '<div class="tweaks__row"><span>' + g.label + '</span><div class="tweaks__seg' + '" data-key="' + g.key + '" role="group" aria-label="' + g.label + '">';
      g.opts.forEach(function (o) { html += '<button type="button" data-val="' + o[0] + '">' + o[1] + "</button>"; });
      html += "</div>" + (g.note ? '<p class="tweaks__note"></p>' : "") + "</div>";
    });
    html += '<div class="tweaks__foot"><button type="button" data-act="reset">Reset</button>' + (preview ? "" : '<button type="button" data-act="hide">Hide panel</button>') + "</div></div>";
    el.innerHTML = html;
    document.body.appendChild(el);

    function sync() {
      // Big text and Platform change the List, Grid and Piles only.
      var fixed = state.work === "map" || state.work === "now";
      ["lead", "plat"].forEach(function (k) {
        el.querySelectorAll('[data-key="' + k + '"] button').forEach(function (b) { b.disabled = fixed; });
      });
      GROUPS.forEach(function (g) {
        var cur = state[g.key] || (g.def || "");
        el.querySelectorAll('[data-key="' + g.key + '"] button').forEach(function (b) {
          b.setAttribute("aria-pressed", String(b.getAttribute("data-val") === cur));
        });
        if (g.note) el.querySelector('[data-key="' + g.key + '"]').nextElementSibling.textContent = g.note[cur] || "";
      });
    }
    sync();
    // The console header changes gravity and theme too: keep the panel in step.
    window.addEventListener("os:save", function (e) { state = e.detail; sync(); });

    el.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      var head = e.target.closest(".tweaks__head");
      if (head) {
        state.min = !state.min; write(state);
        el.classList.toggle("is-min", state.min);
        head.setAttribute("aria-expanded", String(!state.min));
        head.querySelector("span").textContent = state.min ? "show" : "hide";
        return;
      }
      if (!b) return;
      var act = b.getAttribute("data-act");
      if (act === "reset") { state = { show: true }; write(state); apply(); sync(); return; }
      if (act === "hide") { state.show = false; write(state); el.remove(); return; }
      var key = b.parentNode.getAttribute("data-key");
      state[key] = b.getAttribute("data-val");
      write(state); apply(); sync();
    });
    el.querySelector(".tweaks__head").addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.click(); }
    });
  }

  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", apply);
  apply();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
