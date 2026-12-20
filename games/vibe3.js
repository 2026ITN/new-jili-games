/* New JILI vibe3.js — visual hooks ONLY for vibe3.css.
   Adds/removes .v3-* classes; never touches bets, payouts,
   balances, RNG or game state. Load after the game scripts. */
(function () {
  "use strict";
  if (window.__vibe3) return;
  window.__vibe3 = true;

  function $(id) { return document.getElementById(id); }
  function pulse(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; /* restart CSS animation */
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms);
  }
  function on(id, ev, fn) {
    var el = $(id);
    if (el) el.addEventListener(ev, fn);
  }

  function init() {
    /* Fishing: cannon recoil + muzzle flash on fish tap.
       Delegated, because fish buttons are rebuilt by asset14.js. */
    var pond = $("fishPond2");
    if (pond) pond.addEventListener("pointerdown", function (e) {
      if (e.target.closest && e.target.closest(".ofish")) pulse(pond, "v3-shot", 300);
    });

    /* Big Wheel: pointer tick while spinning, glow on landing. */
    var wheelWrap = document.querySelector("#view-wheel .wheel2-wrap");
    on("wheelBtn", "click", function () {
      if (!wheelWrap) return;
      wheelWrap.classList.remove("v3-landed");
      wheelWrap.classList.add("v3-spinning");
      setTimeout(function () { wheelWrap.classList.remove("v3-spinning"); },
        document.body.classList.contains("px-turbo") ? 1700 : 4300);
    });

    /* Plinko: bucket wave while the ball drops. */
    var plinkoWrap = document.querySelector("#view-plinko .plinko-wrap");
    var bucketStrip = $("plinkoBuckets");
    on("plinkoBtn", "click", function () {
      var rows = parseInt(($("plinkoRows") || {}).value, 10) || 12;
      var ms = rows * 105 + 250; /* matches asset8.js step timing, visual only */
      if (plinkoWrap) pulse(plinkoWrap, "v3-dropping", ms);
      if (bucketStrip) pulse(bucketStrip, "v3-dropping", ms);
      if (bucketStrip) bucketStrip.querySelectorAll(".v3-hit")
        .forEach(function (b) { b.classList.remove("v3-hit"); });
    });

    /* Scratch: clear reveal state on a new card. */
    var scratchWrap = document.querySelector("#view-scratch .scratch-wrap");
    on("scratchBtn", "click", function () {
      if (!scratchWrap) return;
      scratchWrap.classList.remove("v3-revealed");
      scratchWrap.querySelectorAll(".v3-match")
        .forEach(function (c) { c.classList.remove("v3-match"); });
    });
    var pct = $("scratchPct");
    if (pct && scratchWrap) new MutationObserver(function () {
      if (pct.textContent.trim() === "100%") scratchWrap.classList.add("v3-revealed");
    }).observe(pct, { childList: true, characterData: true, subtree: true });

    /* Result banners: view flash + per-game landing highlights.
       Reads only the banner's existing win/lose class and text. */
    var views = ["fishing", "sicbo", "dice", "mines", "wheel", "plinko", "scratch"];
    views.forEach(function (game) {
      var view = $("view-" + game);
      if (!view) return;
      var banner = view.querySelector(".result-banner");
      if (!banner) return;
      new MutationObserver(function () {
        if (!banner.classList.contains("show")) return;
        if (banner.classList.contains("win")) pulse(view, "v3-win", 950);
        else if (banner.classList.contains("lose")) pulse(view, "v3-lose", 750);

        if (game === "wheel" && wheelWrap) {
          wheelWrap.classList.remove("v3-spinning");
          pulse(wheelWrap, "v3-landed", 1600);
        }
        if (game === "plinko" && bucketStrip) {
          var m = /bucket\s+(\d+)/i.exec(banner.textContent || "");
          var hit = m && bucketStrip.children[parseInt(m[1], 10) - 1];
          if (hit) hit.classList.add("v3-hit");
        }
        if (game === "scratch" && scratchWrap) {
          scratchWrap.classList.add("v3-revealed");
          var cells = scratchWrap.querySelectorAll(".scratch-cell");
          var counts = {};
          cells.forEach(function (c) {
            var s = c.textContent.trim();
            counts[s] = (counts[s] || 0) + 1;
          });
          cells.forEach(function (c) {
            if (counts[c.textContent.trim()] >= 3) c.classList.add("v3-match");
          });
        }
      }).observe(banner, { attributes: true, attributeFilter: ["class"] });
    });
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})();
