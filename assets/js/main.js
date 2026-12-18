/* ============================================================
   Dr Dživdžanovski — interakcije
   Sve animacije poštuju prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Header + progres skrola ---------- */
  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".scroll-progress");

  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobilni meni ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".mobile-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.style.overflow = open ? "hidden" : "";
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        toggle.focus();
      }
    });
  }

  /* ---------- Reveal pri skrolovanju ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("revealed"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Brojači ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (reducedMotion) { el.textContent = target + suffix; return; }
    var start = null, dur = 1600;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Paralaksa zuba (hero i unutrašnje stranice) ---------- */
  var hero = document.querySelector(".hero, .page-hero");
  var tooth = document.querySelector(".tooth-float, .tooth-watermark");
  if (hero && tooth && finePointer && !reducedMotion) {
    var rx = 0, ry = 0, cx = 0, cy = 0, rafId = null;
    function loop() {
      cx += (rx - cx) * 0.06;
      cy += (ry - cy) * 0.06;
      tooth.style.translate = cx + "px " + cy + "px";
      if (Math.abs(rx - cx) > 0.1 || Math.abs(ry - cy) > 0.1) {
        rafId = requestAnimationFrame(loop);
      } else { rafId = null; }
    }
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      rx = ((e.clientX - r.left) / r.width - 0.5) * 30;
      ry = ((e.clientY - r.top) / r.height - 0.5) * 22;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
    hero.addEventListener("pointerleave", function () {
      rx = 0; ry = 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    });
  }

  /* ---------- Magnetna dugmad ---------- */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = e.clientX - r.left - r.width / 2;
        var dy = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + dx * 0.12 + "px," + dy * 0.18 + "px)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Tilt + spotlight na karticama usluga ---------- */
  document.querySelectorAll(".service-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", px * 100 + "%");
      card.style.setProperty("--my", py * 100 + "%");
      if (finePointer && !reducedMotion) {
        card.style.transform =
          "perspective(800px) rotateX(" + (0.5 - py) * 5 + "deg) rotateY(" + (px - 0.5) * 5 + "deg) translateY(-4px)";
      }
    });
    card.addEventListener("pointerleave", function () {
      card.style.transform = "";
    });
  });

  /* ---------- Slajder recenzija ---------- */
  var slider = document.querySelector("[data-slider]");
  if (slider) {
    var slides = slider.querySelectorAll(".slide");
    var dotsWrap = slider.querySelector(".slider-nav");
    var idx = 0, timer = null;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.className = "slider-dot" + (i === 0 ? " active" : "");
      dot.type = "button";
      dot.setAttribute("aria-label", "Recenzija " + (i + 1));
      dot.addEventListener("click", function () { go(i); restart(); });
      dotsWrap.appendChild(dot);
    });
    var dots = dotsWrap.querySelectorAll(".slider-dot");

    function go(i) {
      slides[idx].classList.remove("active");
      dots[idx].classList.remove("active");
      idx = (i + slides.length) % slides.length;
      slides[idx].classList.add("active");
      dots[idx].classList.add("active");
    }
    function restart() {
      if (timer) clearInterval(timer);
      if (!reducedMotion) timer = setInterval(function () { go(idx + 1); }, 6000);
    }
    restart();
    slider.addEventListener("pointerenter", function () { if (timer) clearInterval(timer); });
    slider.addEventListener("pointerleave", restart);

    /* swipe na dodir */
    var startX = null;
    slider.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    }, { passive: true });
  }

  /* ---------- Lightbox galerija ---------- */
  var galleryItems = document.querySelectorAll("[data-lightbox]");
  if (galleryItems.length) {
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-label", "Uvećana fotografija");
    lb.innerHTML = '<img alt=""><button class="lightbox-close" type="button" aria-label="Zatvori">✕</button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector("img");

    function closeLb() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }
    galleryItems.forEach(function (item) {
      item.addEventListener("click", function () {
        var img = item.querySelector("img");
        lbImg.src = item.getAttribute("data-lightbox") || img.src;
        lbImg.alt = img.alt;
        lb.classList.add("open");
        document.body.style.overflow = "hidden";
      });
    });
    lb.addEventListener("click", function (e) {
      if (e.target !== lbImg) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lb.classList.contains("open")) closeLb();
    });
  }

  /* ---------- Forma za upit (Formspree placeholder) ---------- */
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var endpoint = form.getAttribute("action");
      status.className = "form-status";

      /* honeypot zaštita */
      if (form.querySelector(".hp-field input").value) return;

      if (!endpoint || endpoint.indexOf("FORMSPREE_ID") !== -1) {
        status.textContent = "Forma još nije povezana — pozovite nas direktno ili pošaljite email. (Formspree ID treba uneti u action atribut.)";
        status.classList.add("err");
        return;
      }
      var btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.textContent = "Slanje…";
      fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      }).then(function (res) {
        if (res.ok) {
          form.reset();
          status.textContent = "Hvala! Vaš upit je poslat. Javljamo se u najkraćem roku.";
          status.classList.add("ok");
        } else { throw new Error(); }
      }).catch(function () {
        status.textContent = "Došlo je do greške pri slanju. Pokušajte ponovo ili nas pozovite.";
        status.classList.add("err");
      }).finally(function () {
        btn.disabled = false;
        btn.textContent = "Pošaljite upit";
      });
    });
  }

  /* ---------- Kolačići: saglasnost + Google mapa ---------- */
  var CONSENT_KEY = "dd-cookie-consent";
  var isSubpage = location.pathname.indexOf("/usluge/") !== -1;
  var prefix = isSubpage ? "../" : "";

  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function setConsent(v) {
    try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {}
  }

  function loadMaps() {
    document.querySelectorAll("[data-map]").forEach(function (el) {
      var iframe = document.createElement("iframe");
      iframe.src = el.getAttribute("data-map");
      iframe.title = "Mapa lokacije ordinacije";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.allowFullscreen = true;
      el.replaceWith(iframe);
    });
  }

  /* klik na „Prikaži mapu" = izričita saglasnost za mapu */
  document.querySelectorAll("[data-map] .map-load-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setConsent("all");
      loadMaps();
      removeBanner();
    });
  });

  var banner = null;
  function removeBanner() {
    if (banner) { banner.classList.remove("show"); }
  }
  function showBanner() {
    if (banner) { banner.classList.add("show"); return; }
    banner = document.createElement("div");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Obaveštenje o kolačićima");
    banner.innerHTML =
      '<h2>Kolačići i privatnost</h2>' +
      '<p>Ovaj sajt koristi samo neophodne tehnologije za rad. Uz vašu saglasnost učitavamo i Google mapu, koja može postavljati kolačiće trećih strana. Izbor možete promeniti u svakom trenutku. ' +
      '<a href="' + prefix + 'politika-kolacica.html">Politika kolačića</a></p>' +
      '<div class="cookie-actions">' +
      '<button class="btn btn-primary" type="button" data-consent="all">Prihvatam sve</button>' +
      '<button class="btn btn-ghost" type="button" data-consent="essential">Samo neophodni</button>' +
      '</div>';
    document.body.appendChild(banner);
    banner.querySelectorAll("[data-consent]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = btn.getAttribute("data-consent");
        setConsent(v);
        removeBanner();
        if (v === "all") loadMaps();
      });
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { banner.classList.add("show"); });
    });
  }

  var consent = getConsent();
  if (consent === "all") { loadMaps(); }
  else if (!consent) { showBanner(); }

  /* „Podešavanja kolačića" u futeru */
  document.querySelectorAll(".footer-bottom").forEach(function (fb) {
    var btn = document.createElement("button");
    btn.className = "cookie-settings-link";
    btn.type = "button";
    btn.textContent = "Podešavanja kolačića";
    btn.addEventListener("click", showBanner);
    fb.appendChild(btn);
  });

  /* ---------- Godina u futeru ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();