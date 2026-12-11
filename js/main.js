/* ==========================================================================
   Lumen — interactions (vanilla JavaScript, no dependencies)
   ========================================================================== */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Theme (localStorage + OS preference) ---------- */
  const THEME_KEY = "lumen-theme";
  const savedTheme = localStorage.getItem(THEME_KEY);
  const systemTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  root.dataset.theme = savedTheme || systemTheme;

  $("#themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    $('meta[name="theme-color"]').setAttribute("content", next === "dark" ? "#0b0b14" : "#f7f7fc");
    toast(next === "dark" ? "🌙 Dark mode on" : "☀️ Light mode on");
  });

  /* ---------- Mobile navigation ---------- */
  const burger = $("#burger");
  const navLinks = $("#navLinks");

  const setMenu = (open) => {
    navLinks.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  burger.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  $$(".nav__link").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- Scroll: header state, progress, back-to-top ---------- */
  const header = $("#header");
  const progressBar = $("#progressBar");
  const toTop = $("#toTop");
  let lastY = 0;
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle("is-scrolled", y > 20);
    header.classList.toggle("is-hidden", y > lastY && y > 400 && !navLinks.classList.contains("is-open"));
    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop.classList.toggle("is-visible", y > 600);

    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" }));

  /* ---------- Scroll spy: highlight active nav link ---------- */
  const sections = $$("main section[id]");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      $$(".nav__link").forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => revealer.observe(el));

  /* ---------- Typewriter ---------- */
  const typed = $("#typed");
  const words = ["screen", "phone", "tablet", "laptop", "device"];
  if (typed && !prefersReducedMotion) {
    let w = 0, c = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      let delay = deleting ? 60 : 110;
      if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      else if (!deleting && c === words[w].length) { deleting = true; delay = 1800; }
      c += deleting ? -1 : 1;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2000);
  }

  /* ---------- Animated counters ---------- */
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const duration = prefersReducedMotion ? 0 : 1800;
    const start = performance.now();
    const step = (now) => {
      const p = duration ? Math.min((now - start) / duration, 1) : 1;
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counterObs = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { animateCount(entry.target); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => counterObs.observe(el));

  /* ---------- Tabs (ARIA + arrow-key navigation) ---------- */
  const tabs = $$(".tabs__btn");
  const indicator = $(".tabs__indicator");

  const moveIndicator = (tab) => {
    indicator.style.setProperty("--ind-left", `${tab.offsetLeft}px`);
    indicator.style.setProperty("--ind-width", `${tab.offsetWidth}px`);
  };
  const activateTab = (tab, focus = false) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.classList.toggle("is-active", selected);
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !selected;
      panel.classList.toggle("is-active", selected);
    });
    moveIndicator(tab);
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (e) => {
      const keys = { ArrowRight: 1, ArrowLeft: -1 };
      if (e.key in keys) {
        e.preventDefault();
        activateTab(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") { e.preventDefault(); activateTab(tabs[0], true); }
      else if (e.key === "End") { e.preventDefault(); activateTab(tabs[tabs.length - 1], true); }
    });
  });
  const syncIndicator = () => moveIndicator($(".tabs__btn.is-active"));
  window.addEventListener("resize", syncIndicator);
  document.fonts?.ready.then(syncIndicator);
  syncIndicator();

  /* ---------- Container-query slider ---------- */
  const cqRange = $("#cqRange");
  const cqLive = $("#cqLive");
  cqRange?.addEventListener("input", () => { cqLive.style.width = `${cqRange.value}px`; });

  /* ---------- Gallery filter ---------- */
  const chips = $$(".chip");
  const shots = $$(".shot");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.toggle("is-active", c === chip));
      const filter = chip.dataset.filter;
      shots.forEach((shot) => {
        const show = filter === "all" || shot.dataset.cat === filter;
        shot.classList.toggle("is-hidden", !show);
        if (show && !prefersReducedMotion) {
          shot.animate(
            [{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "scale(1)" }],
            { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          );
        }
      });
    });
  });

  /* ---------- Carousel (scroll-snap + buttons + dots) ---------- */
  const track = $("#carouselTrack");
  const dotsWrap = $("#carouselDots");
  const slides = $$(".quote", track);

  const slideWidth = () => slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  const scrollBySlides = (dir) => track.scrollBy({ left: dir * slideWidth(), behavior: "smooth" });

  $(".carousel__btn--prev").addEventListener("click", () => scrollBySlides(-1));
  $(".carousel__btn--next").addEventListener("click", () => scrollBySlides(1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); scrollBySlides(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); scrollBySlides(-1); }
  });

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.tabIndex = -1;
    dot.addEventListener("click", () => track.scrollTo({ left: i * slideWidth(), behavior: "smooth" }));
    dotsWrap.appendChild(dot);
  });
  const dots = $$("button", dotsWrap);
  const updateDots = () => {
    const index = Math.round(track.scrollLeft / slideWidth());
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
  };
  track.addEventListener("scroll", () => requestAnimationFrame(updateDots), { passive: true });
  updateDots();

  // Gentle autoplay that pauses on interaction or when off-screen
  let autoplay;
  const startAutoplay = () => {
    if (prefersReducedMotion) return;
    stopAutoplay();
    autoplay = setInterval(() => {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
      atEnd ? track.scrollTo({ left: 0, behavior: "smooth" }) : scrollBySlides(1);
    }, 5000);
  };
  const stopAutoplay = () => clearInterval(autoplay);
  ["pointerenter", "focusin", "touchstart"].forEach((ev) => track.addEventListener(ev, stopAutoplay, { passive: true }));
  track.addEventListener("pointerleave", startAutoplay);
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? startAutoplay() : stopAutoplay())).observe(track);

  /* ---------- Pricing toggle ---------- */
  $("#billingToggle").addEventListener("change", (e) => {
    const yearly = e.target.checked;
    $$(".plan__price .amt").forEach((amt) => {
      amt.textContent = yearly ? amt.dataset.yearly : amt.dataset.monthly;
      amt.classList.remove("flip");
      void amt.offsetWidth; // restart animation
      amt.classList.add("flip");
    });
  });

  /* ---------- Form validation ---------- */
  const form = $("#contactForm");
  const messages = {
    valueMissing: "This field is required.",
    typeMismatch: "Please enter a valid email address.",
    tooShort: (el) => `Please use at least ${el.minLength} characters.`,
  };
  const validateField = (el) => {
    const field = el.closest(".field");
    const error = $(".field__error", field);
    let msg = "";
    if (el.validity.valueMissing) msg = messages.valueMissing;
    else if (el.validity.typeMismatch) msg = messages.typeMismatch;
    else if (el.validity.tooShort) msg = messages.tooShort(el);
    error.textContent = msg;
    field.classList.toggle("is-invalid", !!msg);
    field.classList.toggle("is-valid", !msg);
    el.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  };
  $$("input, textarea, select", form).forEach((el) => {
    el.addEventListener("blur", () => validateField(el));
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("is-invalid")) validateField(el); });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = $$("input, textarea, select", form);
    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) {
      fields.find((f) => f.getAttribute("aria-invalid") === "true")?.focus();
      toast("⚠️ Please fix the highlighted fields");
      return;
    }
    const btn = $("button[type=submit]", form);
    btn.classList.add("is-loading");
    btn.disabled = true;
    // Simulated request — this is a static demo with no backend.
    setTimeout(() => {
      btn.classList.remove("is-loading");
      btn.disabled = false;
      form.reset();
      $$(".field", form).forEach((f) => f.classList.remove("is-valid", "is-invalid"));
      toast("🎉 Thanks! Your message has been sent.");
    }, 1400);
  });

  $("#newsletter").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", e.target);
    if (!input.checkValidity()) { toast("⚠️ Enter a valid email"); return; }
    e.target.reset();
    toast("📬 You're subscribed!");
  });

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2800);
  }

  /* ---------- Modal (<dialog>) ---------- */
  const modal = $("#demoModal");
  const vpSize = $("#vpSize");
  const updateVp = () => { vpSize.textContent = `${window.innerWidth} × ${window.innerHeight}px`; };
  $$("[data-open-modal]").forEach((b) => b.addEventListener("click", () => { updateVp(); modal.showModal(); }));
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", () => modal.close()));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); }); // click backdrop
  window.addEventListener("resize", () => { if (modal.open) updateVp(); });

  /* ---------- Pointer effects (desktop only) ---------- */
  if (finePointer && !prefersReducedMotion) {
    // Cursor glow
    const glow = $(".cursor-glow");
    window.addEventListener("pointermove", (e) => {
      glow.style.setProperty("--x", `${e.clientX}px`);
      glow.style.setProperty("--y", `${e.clientY}px`);
    }, { passive: true });

    // Spotlight on feature cards
    $$(".feature").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    // 3D tilt on hero device
    const tilt = $(".tilt");
    const visual = $(".hero__visual");
    visual?.addEventListener("pointermove", (e) => {
      const r = visual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
    });
    visual?.addEventListener("pointerleave", () => { tilt.style.transform = ""; });

    // Magnetic buttons
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- Misc ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
