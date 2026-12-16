/* Starter template behaviour. No dependencies, no inline handlers (CSP-safe). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initNav();
    initReveals();
    initCounters();
    initProgress();
    initMarquee();
    initForm();
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  });

  /* Header gets a glass background once you scroll */
  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu: aria-expanded, Escape to close, closes on link click */
  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
  }

  /* Scroll-triggered reveals, staggered within each parent */
  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement;
      var n = groups.get(p) || 0;
      el.style.setProperty("--i", String(n));
      groups.set(p, n + 1);
    });
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    // Clipped headline lines have no visible area, so watch their parent heading instead.
    var watchers = new Map();
    items.forEach(function (el) {
      var target = el.matches(".display .line") ? el.parentElement : el;
      if (!watchers.has(target)) watchers.set(target, []);
      watchers.get(target).push(el);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        watchers.get(entry.target).forEach(function (el) { el.classList.add("is-in"); });
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    watchers.forEach(function (_, target) { io.observe(target); });
  }

  /* Count-up numbers: 0 -> data-count when scrolled into view.
     The real value is in the HTML, so screen readers and no-JS users get it. */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    var format = function (el, v) {
      var d = parseInt(el.dataset.decimals || "0", 10);
      return (el.dataset.prefix || "") +
        v.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }) +
        (el.dataset.suffix || "");
    };
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;

    var run = function (el) {
      var target = parseFloat(el.dataset.count);
      var duration = parseInt(el.dataset.duration || "1800", 10);
      var start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
        el.textContent = format(el, target * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) {
      // Screen readers get the final value once; the animating digits are hidden from them.
      var sr = document.createElement("span");
      sr.className = "visually-hidden";
      sr.textContent = format(el, parseFloat(el.dataset.count));
      el.after(sr);
      el.setAttribute("aria-hidden", "true");
      el.textContent = format(el, 0);
      io.observe(el);
    });
  }

  /* Progress bar that fills as you scroll through the Process section */
  function initProgress() {
    var bar = document.querySelector("[data-progress]");
    var section = document.querySelector(".process");
    if (!bar || !section) return;
    var ticking = false;
    var update = function () {
      var r = section.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.4;
      var p = Math.min(Math.max((window.innerHeight * 0.6 - r.top) / total, 0), 1);
      bar.style.setProperty("--p", p.toFixed(3));
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* WCAG 2.2.2: moving content must be pausable */
  function initMarquee() {
    var btn = document.querySelector("[data-marquee-toggle]");
    if (!btn) return;
    var wrap = btn.closest(".marquee");
    btn.addEventListener("click", function () {
      var paused = wrap.classList.toggle("is-paused");
      btn.setAttribute("aria-pressed", String(paused));
      btn.textContent = paused ? "Play scrolling logos" : "Pause scrolling logos";
    });
  }

  /* Client-side validation (UX only — always validate again on the server) */
  function initForm() {
    var form = document.querySelector("[data-form]");
    if (!form) return;
    var status = form.querySelector("[data-form-status]");
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var rules = {
      name: function (v) { return v.length >= 2 ? "" : "Please enter your name."; },
      email: function (v) { return emailRe.test(v) ? "" : "Please enter a valid email address, like name@example.com."; },
      message: function (v) { return v.length >= 10 ? "" : "Tell us a bit more (at least 10 characters)."; }
    };
    var check = function (field) {
      var msg = rules[field.name](field.value.trim());
      var err = document.getElementById(field.name + "-err");
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach(function (name) {
      var f = form.elements[name];
      f.addEventListener("blur", function () { if (f.value) check(f); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements.website.value) return; // honeypot tripped
      var firstBad = null;
      Object.keys(rules).forEach(function (name) {
        var f = form.elements[name];
        if (!check(f) && !firstBad) firstBad = f;
      });
      if (firstBad) { firstBad.focus(); status.textContent = ""; return; }
      // TODO: POST to your form endpoint (Formspree, Netlify Forms, your API...). Demo only:
      status.textContent = "Thanks! This is a demo, so nothing was sent.";
      form.reset();
    });
  }
})();
