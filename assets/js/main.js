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
    /* inert: dok je meni zatvoren, linkovi nisu fokusabilni (a11y) */
    menu.inert = true;
    function setMenu(open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      menu.inert = !open;
      document.body.style.overflow = open ? "hidden" : "";
    }
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("nav-open"));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Usluge: podlista u mobilnom meniju ---------- */
  var subBtn = document.querySelector(".mm-sub-btn");
  var subList = document.getElementById("mm-usluge");
  if (subBtn && subList) {
    subBtn.addEventListener("click", function () {
      var open = subList.hidden;
      subList.hidden = !open;
      subBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Usluge: padajući meni (hover / fokus / dodir) ---------- */
  var dropWrap = document.querySelector(".nav-drop-wrap");
  if (dropWrap) {
    var dropLink = dropWrap.querySelector(".nav-link");
    function setDrop(open) {
      dropWrap.classList.toggle("open", open);
      dropLink.setAttribute("aria-expanded", open ? "true" : "false");
    }
    dropWrap.addEventListener("mouseenter", function () { setDrop(true); });
    dropWrap.addEventListener("mouseleave", function () { setDrop(false); });
    dropWrap.addEventListener("focusin", function () { setDrop(true); });
    dropWrap.addEventListener("focusout", function (e) {
      if (!dropWrap.contains(e.relatedTarget)) setDrop(false);
    });
    /* Dodirni ekran bez hovera: prvi dodir otvara, drugi vodi na stranicu */
    if (window.matchMedia("(hover: none)").matches) {
      dropLink.addEventListener("click", function (e) {
        if (!dropWrap.classList.contains("open")) {
          e.preventDefault();
          setDrop(true);
        }
      });
      document.addEventListener("click", function (e) {
        if (!dropWrap.contains(e.target)) setDrop(false);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dropWrap.classList.contains("open")) {
        setDrop(false);
        dropLink.blur();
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

  /* ---------- Leteće zubići uz ivice strane (dekoracija) ---------- */
  if (!reducedMotion) {
    var layer = document.createElement("div");
    layer.className = "tooth-fly-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    var FILLS = ["#FFFFFF", "#EAF4FA", "#D6E8F3", "#C4DDEC"];
    var live = 0;

    function toothSVG(crown) {
      var fill = FILLS[Math.floor(Math.random() * FILLS.length)];
      return (
        '<svg viewBox="0 0 24 26" xmlns="http://www.w3.org/2000/svg">' +
        (crown
          ? '<path d="M8 4.6 9.6 1.6 12 3.8 14.4 1.6 16 4.6 15.3 6.6 8.7 6.6Z" fill="#F2C14E" stroke="#C9962E" stroke-width=".6" stroke-linejoin="round"/>'
          : "") +
        '<path d="M12 ' + (crown ? "5.4" : "3") +
        'C8 5.4 5 7.9 5 11.4c0 2.5 1 4 1.6 6.5.5 2 .7 5.5 2.4 5.5 1.6 0 1.3-3.5 3-3.5s1.4 3.5 3 3.5c1.7 0 1.9-3.5 2.4-5.5.6-2.5 1.6-4 1.6-6.5C19 7.9 16 5.4 12 5.4Z" ' +
        'fill="' + fill + '" stroke="#6D92A9" stroke-width="1" stroke-linejoin="round"/>' +
        '<g class="tf-eyes" fill="#162E40"><circle cx="9.6" cy="12" r=".95"/><circle cx="14.4" cy="12" r=".95"/></g>' +
        '<circle cx="8" cy="14.2" r="1" fill="rgba(226,148,148,.45)"/><circle cx="16" cy="14.2" r="1" fill="rgba(226,148,148,.45)"/>' +
        '<path d="M9.7 14.6c.9 1.1 3.7 1.1 4.6 0" fill="none" stroke="#162E40" stroke-width=".9" stroke-linecap="round"/>' +
        "</svg>"
      );
    }

    function spawnTooth() {
      var small = window.innerWidth <= 900;
      if (document.hidden || live >= (small ? 2 : 3)) return;
      var el = document.createElement("span");
      el.className = "tooth-fly";
      var size = small ? 18 + Math.random() * 8 : 30 + Math.random() * 16;
      var leftSide = Math.random() < 0.5;
      var lane = small ? 1 + Math.random() * 4 : 1.5 + Math.random() * 5.5;
      el.style.left = leftSide ? lane + "vw" : "auto";
      el.style.right = leftSide ? "auto" : lane + "vw";
      el.style.width = size + "px";
      el.style.opacity = small ? 0.4 : 0.75;
      var dur = 15 + Math.random() * 9;
      el.style.animationDuration = dur + "s";
      var bob = document.createElement("span");
      bob.className = "tooth-bob";
      bob.style.animationDuration = 1.8 + Math.random() * 1.4 + "s";
      bob.innerHTML = toothSVG(Math.random() < 0.25);
      el.appendChild(bob);
      live++;
      el.addEventListener("animationend", function () {
        el.remove();
        live--;
      });
      layer.appendChild(el);
    }

    function schedule() {
      var small = window.innerWidth <= 900;
      var wait = small ? 8000 + Math.random() * 5000 : 5000 + Math.random() * 4000;
      setTimeout(function () {
        spawnTooth();
        schedule();
      }, wait);
    }
    setTimeout(spawnTooth, 1400);
    setTimeout(spawnTooth, 3200);
    schedule();
  }
})();