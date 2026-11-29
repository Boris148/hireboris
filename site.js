/* hireboris.com v5: the switches, the Cyber Monday deal (numbers in /cyber-config.js), the floating Boris, the one showcase phone, and the three taps before the calendar. */
(function () {
  "use strict";

  // ---- switches (the one place to turn things on and off) ----
  var BOOKING_URL = "https://api.leadconnectorhq.com/widget/booking/ys5VGNHlqc0LOathxxMi";
  var GUARANTEE_ON = true; // DRAFT "working in 14 days" promise. Not approved yet. false hides every [data-guarantee].
  var FOUNDING_ON = false; // The Founding 10 ($3,497 Business setup + bonuses). Bonuses not approved yet. false hides every [data-founding].
  var QUALIFY_ON = true;   // three taps before the calendar. false = every "Book a call" opens the calendar directly.
  var NETWORK_ON = false;  // "skills are shared, your data never is" line. DRAFT wording, needs approval and a privacy-policy line. false hides every [data-network].

  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  all("[data-guarantee]").forEach(function (el) { el.hidden = !GUARANTEE_ON; });
  all("[data-founding]").forEach(function (el) { el.hidden = !FOUNDING_ON; });
  all("[data-network]").forEach(function (el) { el.hidden = !NETWORK_ON; });
  all("[data-extras]").forEach(function (el) { el.hidden = !GUARANTEE_ON && !FOUNDING_ON; });

  // ---- the Cyber Monday deal. Its switch (CYBER_ON) and every number live in /cyber-config.js. ----
  // Live = CYBER_ON, before the deadline, and spots left. While live: [data-cyber] shows and [data-cyber-off] hides.
  // Off, past the deadline or sold out: the reverse, which is the normal v5 page. The deadline is an exact instant
  // (Central time is written into it), so the countdown is the same wherever the visitor is.
  var C = window.BORIS_CYBER || {};
  var cyEnd = Date.parse(C.deadline || "");
  var cyLeft = Math.max(0, (C.spotsTotal || 0) - (C.spotsSold || 0));
  var cyLive = function () { return C.CYBER_ON === true && cyEnd > Date.now() && cyLeft > 0; };
  var cyApply = function () {
    var on = cyLive();
    document.documentElement.classList.toggle("cyber-live", on);
    all("[data-cyber]").forEach(function (el) { el.hidden = !on; });
    all("[data-cyber-off]").forEach(function (el) { el.hidden = on; });
    return on;
  };
  if (cyApply()) {
    var usd = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
    var cyText = { setup: usd(C.setup), regular: usd(C.setupRegular), monthly: usd(C.monthly), trial: C.trialDays, min: C.minMonths, gdays: C.guaranteeDays, left: cyLeft, total: C.spotsTotal, ends: C.deadlineLabel, name: C.name };
    all("[data-cy]").forEach(function (el) { var v = cyText[el.getAttribute("data-cy")]; if (v !== undefined && v !== null) el.textContent = v; });
    // Claim: the Stripe Payment Link when there is one, otherwise the booking calendar
    all("[data-claim]").forEach(function (a) {
      if (C.checkoutUrl) { a.href = C.checkoutUrl; a.removeAttribute("target"); }
      else a.href = (C.bookingUrl || BOOKING_URL) + "?utm_source=hireboris&utm_medium=site&utm_campaign=cyber-monday&utm_content=claim";
    });
    all("[data-claim-note]").forEach(function (el) { el.hidden = !!C.checkoutUrl; });
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    var clocks = all("[data-cy-clock]");
    var tick = function () {
      if (!cyLive()) { cyApply(); clearInterval(timer); return; } // the deadline passed with the page open
      var t = Math.floor((cyEnd - Date.now()) / 1000);
      var d = Math.floor(t / 86400);
      var text = "ends in " + (d ? d + "d " : "") + two(Math.floor(t % 86400 / 3600)) + ":" + two(Math.floor(t % 3600 / 60)) + ":" + two(t % 60);
      clocks.forEach(function (el) { el.textContent = text; });
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BASE = ((document.currentScript && document.currentScript.src) || "/site.js").replace(/site\.js.*$/, "");

  // ---- floating Boris: idle loop, a "done" hop with sparkles now and then, tap to say hi ----
  // Same rule as the app: Apple's engine plays HEVC with alpha (.mov); everyone else gets VP9 alpha (.webm).
  var ua = navigator.userAgent;
  var apple = /iPhone|iPad|iPod/.test(ua) || (/Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(ua));
  var clip = function (name) { return BASE + "img/boris/" + name + (apple ? ".mov" : ".webm"); };
  all("[data-boris]").forEach(function (boris) {
    // two stacked clips, so there is never an empty frame: idle loops underneath, "done" plays on top during a hop
    var idle = boris.querySelector("[data-idle]");
    var done = boris.querySelector("[data-done]");
    var busy = false;
    var quiet = function (p) { if (p && p.catch) p.catch(function () {}); };
    var hop = function () {
      if (busy) return;
      busy = true;
      boris.classList.remove("is-burst");
      void boris.offsetWidth;
      boris.classList.add("is-burst");
      setTimeout(function () { boris.classList.remove("is-burst"); }, 1300);
      if (reduce) { busy = false; return; }
      var end = function () { boris.classList.remove("is-hop"); busy = false; };
      done.currentTime = 0;
      done.addEventListener("playing", function () { boris.classList.add("is-hop"); }, { once: true });
      done.onended = end;
      quiet(done.play());
      setTimeout(function () { if (busy) end(); }, 6000);
    };
    if (!reduce) {
      idle.src = clip("idle");
      done.src = clip("done");
      idle.addEventListener("playing", function () { boris.classList.add("is-playing"); }, { once: true });
      quiet(idle.play());
    }
    boris.addEventListener("click", hop);
    setTimeout(hop, 1800);
    setInterval(function () { if (!document.hidden) hop(); }, 16000);
  });

  // ---- phones: the header button waits until the hero's own button has scrolled away (one blue button at a time) ----
  // (there are two hero button rows, the normal one and the Cyber Monday one; only one is ever shown)
  var heroCtas = all("[data-hero-cta]");
  var topBtns = all(".top .btn");
  if (heroCtas.length && topBtns.length && "IntersectionObserver" in window) {
    var inView = heroCtas.map(function () { return false; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { inView[heroCtas.indexOf(en.target)] = en.isIntersecting; });
      var wait = inView.indexOf(true) !== -1;
      topBtns.forEach(function (b) { b.classList.toggle("is-wait", wait); });
    }, { rootMargin: "-56px 0px 0px 0px" });
    heroCtas.forEach(function (el) { io.observe(el); });
  }

  // ---- watch him work: one phone. Business / Life, then pick a job. The recording plays only while it's on screen. ----
  all("[data-show]").forEach(function (show) {
    var video = show.querySelector("video");
    var segs = all("[data-group]", show);
    var rows = all("[data-chips]", show);
    var chips = all("[data-s]", show);
    var title = show.querySelector("[data-cap-title]");
    var you = show.querySelector("[data-cap-you]");
    var ask = show.querySelector("[data-cap-ask]");
    var onScreen = false;
    var sync = function () {
      if (onScreen && !reduce) { var p = video.play(); if (p && p.catch) p.catch(function () { video.controls = true; }); }
      else if (!video.paused) video.pause();
    };
    var pick = function (chip) {
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
      var id = chip.getAttribute("data-s");
      title.textContent = chip.getAttribute("data-title");
      you.textContent = "You: “" + chip.getAttribute("data-you") + "”";
      ask.textContent = chip.getAttribute("data-ask");
      video.poster = BASE + "img/app/" + id + ".jpg";
      video.src = BASE + "img/app/" + id + ".mp4";
      video.setAttribute("aria-label", "Recording of the Boris app. " + chip.getAttribute("data-title"));
      show.setAttribute("data-now", id);
      sync();
    };
    var group = function (name) {
      segs.forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-group") === name ? "true" : "false"); });
      rows.forEach(function (r) { r.hidden = r.getAttribute("data-chips") !== name; });
      var row = show.querySelector('[data-chips="' + name + '"]');
      pick(row.querySelector('[aria-pressed="true"]') || row.querySelector("[data-s]"));
    };
    segs.forEach(function (b) { b.addEventListener("click", function () { group(b.getAttribute("data-group")); }); });
    chips.forEach(function (c) { c.addEventListener("click", function () { pick(c); }); });
    if (reduce) video.controls = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; sync(); }, { threshold: 0.2 }).observe(video);
    } else onScreen = true;
    if (segs.length) group(segs[0].getAttribute("data-group")); else pick(chips[0]);
  });

  // ---- three taps before the calendar ----
  // Static only: answers stay in localStorage ("boris.qualify.v1") and ride along on the calendar link as utm_content.
  // Nothing is posted anywhere.
  var q = document.querySelector("[data-q]");
  if (q && QUALIFY_ON) {
    var ORDER = ["plan", "first", "when", "done"];
    var LABEL = { inbox: "your email and calendar", followups: "your follow-ups and CRM", ads: "your ads and reports", builds: "the things you need built", home: "home and family", other: "what you have in mind" };
    var ans = {};
    var stepEl = q.querySelector("[data-q-step]");
    var goEl = q.querySelector("[data-q-go]");
    var seeEl = q.querySelector("[data-q-see]");
    var sumEl = q.querySelector("[data-q-sum]");
    var skipEl = q.querySelector("[data-q-skip]");
    var lastFocus = null;
    var link = function () {
      var here = new URLSearchParams(location.search);
      var u = new URLSearchParams();
      u.set("utm_source", here.get("utm_source") || "hireboris");
      u.set("utm_medium", here.get("utm_medium") || "site");
      if (here.get("utm_campaign")) u.set("utm_campaign", here.get("utm_campaign"));
      u.set("utm_content", [ans.plan || "na", ans.first || "na", ans.when || "na"].join("."));
      return BOOKING_URL + "?" + u.toString();
    };
    var pane = function (name) {
      ORDER.forEach(function (n) { q.querySelector('[data-q-pane="' + n + '"]').hidden = n !== name; });
      var i = ORDER.indexOf(name);
      stepEl.textContent = i < 3 ? (i + 1) + " of 3" : "Last step";
      skipEl.hidden = name === "done";
      if (name === "done") {
        goEl.href = link();
        sumEl.textContent = "We'll start the call with " + (LABEL[ans.first] || "what you'd hand him first") + ".";
        seeEl.hidden = ans.when !== "looking";
      }
      var f = q.querySelector('[data-q-pane="' + name + '"] button, [data-q-pane="' + name + '"] a');
      if (f) f.focus({ preventScroll: true });
    };
    var open = function (plan) {
      lastFocus = document.activeElement;
      ans = { plan: plan || undefined };
      q.hidden = false;
      document.documentElement.classList.add("q-open");
      pane(plan ? "first" : "plan");
    };
    var close = function () {
      q.hidden = true;
      document.documentElement.classList.remove("q-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    all("[data-book]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        open(a.getAttribute("data-plan"));
      });
    });
    q.addEventListener("click", function (e) {
      var b = e.target.closest("[data-v]");
      if (b) {
        var name = b.closest("[data-q-pane]").getAttribute("data-q-pane");
        ans[name] = b.getAttribute("data-v");
        try { localStorage.setItem("boris.qualify.v1", JSON.stringify(ans)); } catch (err) {}
        pane(ORDER[ORDER.indexOf(name) + 1]);
        return;
      }
      if (e.target === q || e.target.closest("[data-q-close]") || e.target.closest("[data-q-see]")) { close(); return; }
      if (e.target.closest("[data-q-go]") || e.target.closest("[data-q-skip]")) setTimeout(close, 300);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !q.hidden) close(); });
    if (location.hash === "#book") open(); // /start/ and old links land here
  }
})();
