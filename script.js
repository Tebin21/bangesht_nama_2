/* =====================================================================
   ژیلە — Luxury Baby Birthday Invitation
   script.js — small, focused modules, one DOMContentLoaded entry point
   ===================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------------------- Preloader ---------------------------- */
  function initPreloader() {
    var pre = document.getElementById("preloader");
    if (!pre) return;

    var ringFill = document.getElementById("preloaderRingFill");
    var badge = document.getElementById("preloaderPercent");
    var loadingPercent = document.getElementById("preloaderLoadingPercent");
    var particlesWrap = document.getElementById("preloaderParticles");
    var petalsWrap = document.getElementById("preloaderPetals");

    document.body.classList.add("locked");

    var circumference = 578.05;
    if (ringFill && ringFill.r) {
      circumference = 2 * Math.PI * ringFill.r.baseVal.value;
      ringFill.style.strokeDasharray = circumference.toFixed(2);
    }

    var done = false;
    var petalTimer = null;

    function setPercent(p) {
      var text = Math.round(p) + "%";
      if (ringFill) {
        ringFill.style.strokeDashoffset = (circumference * (1 - p / 100)).toFixed(2);
      }
      if (badge) badge.textContent = text;
      if (loadingPercent) loadingPercent.textContent = text;
    }

    function finish() {
      if (done) return;
      done = true;
      if (petalTimer) window.clearInterval(petalTimer);
      setPercent(100);
      pre.classList.add("hide");
      document.body.classList.remove("locked");
      document.body.classList.add("loaded"); // cues the hero + main cinematic entrance
      window.dispatchEvent(new CustomEvent("preloaderFinished"));
      window.setTimeout(function () {
        pre.style.display = "none";
      }, 1100);
    }

    /* Preload + decode every <img> on the page up front so nothing ever
       pops in later while scrolling — the preloader stays up until every
       one of them has finished loading (or errored out; a broken asset
       must never hang the whole site behind the loading screen). */
    var imageUrls = [];
    Array.prototype.forEach.call(document.querySelectorAll("img[src]"), function (img) {
      if (imageUrls.indexOf(img.src) === -1) imageUrls.push(img.src);
    });
    var imagesTotal = imageUrls.length;
    var imagesLoaded = 0;
    var imagesReady = imagesTotal === 0;

    function preloadOne(url) {
      return new Promise(function (resolve) {
        var img = new Image();
        function settle() {
          imagesLoaded++;
          resolve();
        }
        img.onload = function () {
          if (img.decode) {
            img.decode().then(settle).catch(settle);
          } else {
            settle();
          }
        };
        img.onerror = settle;
        img.src = url;
      });
    }

    var allImagesPromise = imagesReady
      ? Promise.resolve()
      : Promise.all(imageUrls.map(preloadOne)).then(function () {
          imagesReady = true;
        });

    // Safety net in case an image never resolves, e.g. a stalled request.
    window.setTimeout(function () {
      imagesReady = true;
    }, 15000);

    if (prefersReducedMotion) {
      setPercent(100);
      allImagesPromise.then(finish);
      window.setTimeout(finish, 15000);
      return;
    }

    /* glowing floating particles */
    if (particlesWrap) {
      for (var i = 0; i < 7; i++) {
        var particle = document.createElement("span");
        particle.className = "pl-particle";
        particle.style.setProperty("--px", (Math.random() * 100).toFixed(1) + "%");
        particle.style.setProperty("--psz", (3 + Math.random() * 6).toFixed(1) + "px");
        particle.style.setProperty("--pdur", (6 + Math.random() * 6).toFixed(1) + "s");
        particle.style.setProperty("--pdelay", (Math.random() * 6).toFixed(1) + "s");
        particlesWrap.appendChild(particle);
      }
    }

    /* occasional falling petals */
    var petalEmoji = ["🌸", "🌸", "🌺"];
    function spawnPetal() {
      if (done || !petalsWrap) return;
      var petal = document.createElement("span");
      petal.className = "pl-petal";
      petal.textContent = petalEmoji[Math.floor(Math.random() * petalEmoji.length)];
      petal.style.setProperty("--px", (6 + Math.random() * 88).toFixed(1) + "%");
      petal.style.setProperty("--psz", (1 + Math.random() * .7).toFixed(2) + "rem");
      petal.style.setProperty("--pdur", (7 + Math.random() * 4).toFixed(1) + "s");
      petalsWrap.appendChild(petal);
      petal.addEventListener("animationend", function () { petal.remove(); });
    }
    spawnPetal();
    petalTimer = window.setInterval(spawnPetal, 1600 + Math.random() * 1200);

    /* progress: a deliberate, time-based easing curve so the reveal always
       feels cinematic — a fast cached load can't rush past it, and a slow
       one just holds near 99% until every image is actually decoded. */
    var DURATION = 2400; // ms — minimum time the ring takes to fill
    var startTime = null;
    var loaded = false;

    window.addEventListener("load", function () {
      loaded = true;
    });

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function tick(now) {
      if (done) return;
      if (startTime === null) startTime = now;
      var t = Math.min((now - startTime) / DURATION, 1);
      var timeProgress = easeOutCubic(t) * 100;
      var imageProgress = imagesTotal ? (imagesLoaded / imagesTotal) * 100 : 100;
      var display = Math.max(timeProgress, imageProgress);
      var ready = t >= 1 && loaded && imagesReady;
      if (!ready) display = Math.min(display, 99);
      setPercent(display);

      if (ready) {
        setPercent(100);
        window.setTimeout(finish, 500);
        return;
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  /* ---------------------------- Ambient bubbles ---------------------------- */
  function initBubbles() {
    var field = document.createElement("div");
    field.className = "bubble-field";
    field.setAttribute("aria-hidden", "true");

    var count = prefersReducedMotion ? 0 : 8;
    for (var i = 0; i < count; i++) {
      var b = document.createElement("span");
      b.className = "bubble";
      b.style.setProperty("--bx", Math.random() * 100 + "%");
      b.style.setProperty("--bs", 8 + Math.random() * 16 + "px");
      b.style.setProperty("--bdur", 10 + Math.random() * 10 + "s");
      b.style.setProperty("--bdelay", Math.random() * 10 + "s");
      field.appendChild(b);
    }
    document.body.appendChild(field);
  }

  /* ---------------------------- Hero gold-dust atmosphere ---------------------------- */
  function initHeroAtmosphere() {
    var field = document.getElementById("heroDust");
    if (!field || prefersReducedMotion) return;

    var count = 12;
    for (var i = 0; i < count; i++) {
      var d = document.createElement("span");
      d.className = "dust";
      d.style.setProperty("--dx", Math.random() * 100 + "%");
      d.style.setProperty("--dsz", 2 + Math.random() * 4 + "px");
      d.style.setProperty("--ddur", 9 + Math.random() * 10 + "s");
      d.style.setProperty("--ddel", Math.random() * 12 + "s");
      field.appendChild(d);
    }
  }

  /* ---------------------------- Invitation card petal rain ---------------------------- */
  function initTextcardPetals() {
    var field = document.getElementById("textcardPetals");
    if (!field || prefersReducedMotion) return;

    var count = 6;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "petal";
      p.textContent = "🌸";
      p.style.setProperty("--px", Math.random() * 96 + 2 + "%");
      p.style.setProperty("--psz", (.55 + Math.random() * .55).toFixed(2) + "rem");
      p.style.setProperty("--pdur", (8 + Math.random() * 7).toFixed(1) + "s");
      p.style.setProperty("--pdel", (Math.random() * 9).toFixed(1) + "s");
      p.style.setProperty("--pdrift", 10 + Math.random() * 24 + "px");
      p.style.setProperty("--prot", 140 + Math.random() * 160 + "deg");
      field.appendChild(p);
    }
  }

  /* ---------------------------- Scroll reveal ---------------------------- */
  // On mobile, the gallery/hero photos are pulled out of the generic
  // parallel reveal below and given their own observer: a higher
  // intersection threshold (they must be substantially on screen before
  // starting, not just clipping into view while a neighboring section is
  // still partly visible) and a strict one-at-a-time queue, so only a
  // single photo is ever mid-reveal — and therefore only a single photo
  // ever needs a compositor layer (see the ".is-revealing" mobile CSS) —
  // at any moment during the guided scroll. Desktop keeps the original
  // parallel behavior untouched.
  function initScrollReveal() {
    var allTargets = Array.prototype.slice.call(
      document.querySelectorAll("[data-reveal]")
    );
    if (!allTargets.length) return;

    if (!("IntersectionObserver" in window)) {
      allTargets.forEach(function (t) {
        t.classList.add("in-view");
      });
      return;
    }

    var isMobile = window.matchMedia("(max-width: 640px)").matches;
    var GALLERY_SELECTOR = ".hero-photo-wrap, .photo-card, .frame";

    var galleryTargets = [];
    var otherTargets = [];
    allTargets.forEach(function (t) {
      if (isMobile && t.matches(GALLERY_SELECTOR)) {
        galleryTargets.push(t);
      } else {
        otherTargets.push(t);
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    otherTargets.forEach(function (t) {
      observer.observe(t);
    });

    if (!galleryTargets.length) return;

    var GALLERY_REVEAL_MS = 950; // matches --dur-med (.9s) + a small safety margin
    var queue = [];
    var revealing = false;

    function revealNext() {
      if (revealing || !queue.length) return;
      revealing = true;
      var target = queue.shift();
      target.classList.add("is-revealing");
      target.classList.add("in-view");
      window.setTimeout(function () {
        target.classList.remove("is-revealing");
        revealing = false;
        revealNext();
      }, GALLERY_REVEAL_MS);
    }

    var galleryObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            galleryObserver.unobserve(entry.target);
            queue.push(entry.target);
            revealNext();
          }
        });
      },
      { threshold: 0.55 }
    );
    galleryTargets.forEach(function (t) {
      galleryObserver.observe(t);
    });
  }

  /* ---------------------------- Scroll-driven parallax + nav dots ---------------------------- */
  function initScrollEffects() {
    var placeholders = document.querySelectorAll(".parallax-frame");
    var navDots = document.querySelectorAll(".nav-dot");
    var sections = document.querySelectorAll(".section[id]");
    if (!sections.length) return;

    var ticking = false;

    function update() {
      var vh = window.innerHeight;
      var center = vh / 2;

      if (!prefersReducedMotion) {
        placeholders.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          var elCenter = rect.top + rect.height / 2;
          var offset = (elCenter - center) * 0.06;
          var clamped = Math.max(-24, Math.min(24, offset));
          el.style.setProperty("--py", clamped.toFixed(1) + "px");
        });
      }

      var activeId = sections[0].id;
      var closest = Infinity;
      sections.forEach(function (sec) {
        var rect = sec.getBoundingClientRect();
        if (rect.top <= vh * 0.5 && Math.abs(rect.top) < closest) {
          closest = Math.abs(rect.top);
          activeId = sec.id;
        }
      });
      navDots.forEach(function (dot) {
        dot.classList.toggle("active", dot.dataset.target === activeId);
      });
      document.body.classList.toggle("in-gallery-grid", activeId === "gallery-group");

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  /* ---------------------------- Scroll performance guard ---------------------------- */
  // Marks <body> as "is-scrolling" for the brief window while the user is
  // actively scrolling, so CSS can pause the handful of decorative infinite
  // animations that repaint every frame (background-position / filter
  // sweeps) instead of just translating a GPU layer. They resume the
  // instant scrolling stops, so nothing visually static ever appears —
  // the site just stops paying for their paint cost mid-scroll, which is
  // exactly when it matters most.
  function initScrollPerfGuard() {
    if (prefersReducedMotion) return;
    var stopTimer = null;
    window.addEventListener(
      "scroll",
      function () {
        document.body.classList.add("is-scrolling");
        if (stopTimer) window.clearTimeout(stopTimer);
        stopTimer = window.setTimeout(function () {
          document.body.classList.remove("is-scrolling");
        }, 200);
      },
      { passive: true }
    );
  }

  /* ---------------------------- Auto guided scroll ---------------------------- */
  // A locked, unhurried top-to-bottom cinematic scroll that begins once the
  // preloader clears: manual scrolling (wheel, touch, trackpad, keyboard) is
  // intercepted for the duration so the presentation can't be interrupted or
  // jumped ahead of. It unlocks — instantly and permanently — the moment the
  // visitor double-clicks/double-taps, or the moment it naturally reaches
  // the bottom of the page. It only ever runs once per page load.
  //
  // Root-cause note: this used to call window.scrollTo(x, y) every rAF
  // frame, but the site sets `html { scroll-behavior: smooth }` (for the
  // nav-dot anchor links) — and the 2-argument scrollTo form always defers
  // to that CSS property. Every ~16ms frame was therefore starting its own
  // smooth-scroll animation toward a target only ~1px further down,
  // cancelling the previous one before it had any real velocity, so the
  // page looked locked instead of gliding. The `.scroll-locked` class (see
  // style.css) forces `scroll-behavior: auto` back on for the duration, so
  // each scrollTo() below lands as an exact, un-eased jump — 60 tiny jumps
  // a second read as one smooth glide.
  function initAutoGuidedScroll() {
    if (prefersReducedMotion) return;

    // The visitor must land at the very top for the guided presentation to
    // make sense (e.g. not a reload restored mid-page or a #hash landing).
    if (window.scrollY !== 0) return;

    // Adaptive cruise speed — touch-primary devices read a bit slower than
    // pointer-primary ones so the pace still feels natural on a small screen.
    var isMobile = window.matchMedia("(pointer: coarse)").matches;
    var BASE_SPEED = isMobile ? 100 : 130; // px/s — mobile 90–110, desktop 120–140
    var DECEL_ZONE_RATIO = 0.1; // begin easing out over the final 10% of the page
    var DECEL_ZONE_MAX = 500; // px — but never a runway longer than "a few hundred px"
    var DECEL_MIN_FACTOR = 0.15; // keeps easing forward instead of asymptotically stalling
    var START_DELAY = 900; // ms after the preloader clears, letting the hero entrance breathe
    var DOUBLE_TAP_MS = 350;
    var DOUBLE_TAP_DIST = 40; // px — max finger drift allowed between the two taps

    // Keys that natively page/scroll the viewport; everything else (Tab,
    // Enter, arrow-left/right, etc.) is left alone so it keeps working.
    var SCROLL_KEYS = {
      " ": true,
      Spacebar: true,
      PageUp: true,
      PageDown: true,
      Home: true,
      End: true,
      ArrowUp: true,
      ArrowDown: true,
    };

    var html = document.documentElement;
    var rafId = null;
    var done = false; // permanent: once true, nothing below ever runs again

    function preventWheel(e) {
      e.preventDefault();
    }
    function preventTouchMove(e) {
      e.preventDefault();
    }
    function preventKeyScroll(e) {
      if (SCROLL_KEYS[e.key]) e.preventDefault();
    }
    function onDblClick() {
      stop();
    }
    function onVisibilityChange() {
      if (document.hidden) stop();
    }

    // Native "dblclick" isn't reliably synthesized from a double-tap on
    // touch devices, so double-tap is detected here directly — and its
    // second touchend is prevented so the browser doesn't also read it as
    // a double-tap-to-zoom gesture.
    var lastTapTime = 0;
    var lastTapX = 0;
    var lastTapY = 0;
    function onTouchEnd(e) {
      var touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;
      var now = Date.now();
      var dx = touch.clientX - lastTapX;
      var dy = touch.clientY - lastTapY;
      var isDoubleTap =
        now - lastTapTime < DOUBLE_TAP_MS &&
        Math.sqrt(dx * dx + dy * dy) < DOUBLE_TAP_DIST;

      lastTapTime = isDoubleTap ? 0 : now;
      lastTapX = touch.clientX;
      lastTapY = touch.clientY;

      if (isDoubleTap) {
        e.preventDefault();
        stop();
      }
    }

    // Locking and arming the unlock triggers happen together so there is
    // never a moment where scroll is blocked with no way out.
    function lock() {
      html.classList.add("scroll-locked");
      document.body.classList.add("scroll-locked");
      window.addEventListener("wheel", preventWheel, { passive: false });
      window.addEventListener("touchmove", preventTouchMove, { passive: false });
      window.addEventListener("keydown", preventKeyScroll, { passive: false });
      document.addEventListener("dblclick", onDblClick, true);
      document.addEventListener("touchend", onTouchEnd, { passive: false, capture: true });
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    function unlock() {
      html.classList.remove("scroll-locked");
      document.body.classList.remove("scroll-locked");
      window.removeEventListener("wheel", preventWheel, { passive: false });
      window.removeEventListener("touchmove", preventTouchMove, { passive: false });
      window.removeEventListener("keydown", preventKeyScroll, { passive: false });
      document.removeEventListener("dblclick", onDblClick, true);
      document.removeEventListener("touchend", onTouchEnd, true);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }

    function stop() {
      if (done) return;
      done = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      unlock();
    }

    function run() {
      if (done) return;
      var max = html.scrollHeight - window.innerHeight;
      if (max <= 0 || window.scrollY !== 0) {
        stop(); // nothing to scroll, or something moved during the delay
        return;
      }

      var lastTime = null;

      function step(now) {
        if (done) return;
        if (lastTime === null) lastTime = now;
        var dt = now - lastTime;
        lastTime = now;

        var currentMax = html.scrollHeight - window.innerHeight;
        var remaining = currentMax - window.scrollY;

        // Ease speed down across the final stretch instead of cutting it
        // abruptly — a smoothstep curve (zero slope at both ends) so the
        // deceleration itself feels cinematic rather than mechanical, with
        // a speed floor so it keeps gliding forward instead of crawling
        // asymptotically toward the edge.
        var decelZone = Math.min(currentMax * DECEL_ZONE_RATIO, DECEL_ZONE_MAX);
        var speedFactor = 1;
        if (decelZone > 0 && remaining < decelZone) {
          var t = Math.max(0, remaining / decelZone); // 1 → 0 approaching the bottom
          var eased = t * t * (3 - 2 * t); // smoothstep
          speedFactor = Math.max(DECEL_MIN_FACTOR, eased);
        }

        var next = window.scrollY + (BASE_SPEED * speedFactor * dt) / 1000;

        // Clamp precisely to the bottom so the stop is graceful — no
        // overscroll or bounce past the end of the page — then unlock.
        if (next >= currentMax) {
          window.scrollTo(window.scrollX, currentMax);
          stop();
          return;
        }

        window.scrollTo(window.scrollX, next);
        rafId = window.requestAnimationFrame(step);
      }

      rafId = window.requestAnimationFrame(step);
    }

    window.addEventListener(
      "preloaderFinished",
      function () {
        lock();
        window.setTimeout(run, START_DELAY);
      },
      { once: true }
    );
  }

  /* ---------------------------- Mouse spotlight glow ---------------------------- */
  function initMouseGlow() {
    if (prefersReducedMotion) return;
    var glow = document.querySelector(".mouse-glow");
    if (!glow) return;

    var raf = null;
    window.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        glow.style.setProperty("--mx", e.clientX + "px");
        glow.style.setProperty("--my", e.clientY + "px");
        raf = null;
      });
    });
  }

  /* ---------------------------- Premium frame tap effect (touch) ---------------------------- */
  function initFrameTapEffect() {
    var frames = document.querySelectorAll(".frame");
    if (!frames.length) return;

    frames.forEach(function (frame) {
      frame.addEventListener(
        "touchstart",
        function () {
          frames.forEach(function (f) {
            if (f !== frame) f.classList.remove("is-tapped");
          });
          frame.classList.toggle("is-tapped");
        },
        { passive: true }
      );
    });

    document.addEventListener(
      "touchstart",
      function (e) {
        if (!e.target.closest(".frame")) {
          frames.forEach(function (f) {
            f.classList.remove("is-tapped");
          });
        }
      },
      { passive: true }
    );
  }

  /* ---------------------------- Live countdown + flower particles ---------------------------- */
  function initCountdown() {
    var els = {
      days: document.getElementById("cdDays"),
      hours: document.getElementById("cdHours"),
      minutes: document.getElementById("cdMinutes"),
      seconds: document.getElementById("cdSeconds"),
    };
    var particles = document.getElementById("countdownParticles");
    if (!els.days || !els.hours || !els.minutes || !els.seconds) return;

    var target = new Date(2026, 7, 8, 0, 0, 0).getTime(); // 08 August 2026
    var FLOWERS = ["🌸", "🌺", "🌼", "🌷"];
    var MAX_PARTICLES = 24;

    function pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }
    function pad(n) {
      return String(n).padStart(2, "0");
    }

    function spawn(el) {
      if (!particles) return;
      if (particles.childElementCount >= MAX_PARTICLES) return;
      particles.appendChild(el);
      var cleanup = function () {
        el.remove();
      };
      el.addEventListener("animationend", cleanup);
      // Safety net in case the animation event never fires.
      window.setTimeout(cleanup, 6000);
    }

    function emitTiny() {
      if (prefersReducedMotion) return;
      var el = document.createElement("span");
      el.className = "cd-petal cd-petal--tiny";
      el.textContent = pick(FLOWERS);
      el.style.setProperty("--px", 15 + Math.random() * 70 + "%");
      el.style.setProperty("--psz", (0.6 + Math.random() * 0.35).toFixed(2) + "rem");
      el.style.setProperty("--pdur", (2 + Math.random() * 1) + "s");
      el.style.setProperty("--pdx", Math.round(Math.random() * 40 - 20) + "px");
      el.style.setProperty("--prot", Math.round(Math.random() * 160 - 80) + "deg");
      spawn(el);
    }

    function emitMedium() {
      if (prefersReducedMotion) return;
      var el = document.createElement("span");
      el.className = "cd-petal cd-petal--medium";
      el.textContent = pick(FLOWERS);
      var px = 15 + Math.random() * 70;
      el.style.setProperty("--px", px + "%");
      el.style.setProperty("--psz", (1 + Math.random() * 0.4).toFixed(2) + "rem");
      el.style.setProperty("--pdur", (2.8 + Math.random() * 1) + "s");
      el.style.setProperty("--pdx", Math.round(Math.random() * 50 - 25) + "px");
      el.style.setProperty("--prot", Math.round(Math.random() * 220 - 110) + "deg");
      spawn(el);

      for (var i = 0; i < 3; i++) {
        var sp = document.createElement("span");
        sp.className = "cd-sparkle";
        sp.textContent = "✨";
        sp.style.setProperty("--px", px + (Math.random() * 16 - 8) + "%");
        sp.style.setProperty("--psz", (0.5 + Math.random() * 0.3).toFixed(2) + "rem");
        sp.style.setProperty("--pdur", (0.8 + Math.random() * 0.6) + "s");
        sp.style.setProperty("--pdx", Math.round(Math.random() * 24 - 12) + "px");
        spawn(sp);
      }
    }

    function emitLarge() {
      if (prefersReducedMotion) return;
      var el = document.createElement("span");
      el.className = "cd-petal cd-petal--large";
      el.textContent = pick(FLOWERS);
      el.style.setProperty("--px", 25 + Math.random() * 50 + "%");
      el.style.setProperty("--psz", (1.5 + Math.random() * 0.5).toFixed(2) + "rem");
      el.style.setProperty("--pdur", (3.6 + Math.random() * 1.2) + "s");
      el.style.setProperty("--pdx", Math.round(Math.random() * 30 - 15) + "px");
      el.style.setProperty("--prot", Math.round(Math.random() * 260 - 130) + "deg");
      spawn(el);
    }

    function emitBurst() {
      if (prefersReducedMotion) return;
      var count = 8 + Math.floor(Math.random() * 7); // 8–14
      for (var i = 0; i < count; i++) {
        (function (delay) {
          window.setTimeout(function () {
            var el = document.createElement("span");
            el.className = "cd-petal cd-petal--burst";
            el.textContent = pick(FLOWERS.concat(["✨"]));
            var angle = Math.random() * Math.PI * 2;
            var dist = 60 + Math.random() * 110;
            el.style.setProperty("--px", 50 + "%");
            el.style.setProperty("--psz", (0.7 + Math.random() * 0.7).toFixed(2) + "rem");
            el.style.setProperty("--pdur", (3 + Math.random() * 1.4) + "s");
            el.style.setProperty("--bx", Math.round(Math.cos(angle) * dist) + "px");
            el.style.setProperty("--by", Math.round(Math.sin(angle) * dist - 40) + "px");
            el.style.setProperty("--prot", Math.round(Math.random() * 360) + "deg");
            if (Math.random() > 0.6) {
              el.style.setProperty("--pblur", "blur(.4px)");
            }
            spawn(el);
          }, delay);
        })(i * 40);
      }
    }

    function bump(el) {
      el.classList.remove("tick");
      // Force reflow so the animation can restart on rapid re-triggers.
      void el.offsetWidth;
      el.classList.add("tick");
    }

    var prev = null;

    function tick() {
      var now = Date.now();
      var diff = Math.max(0, target - now);
      var totalSeconds = Math.floor(diff / 1000);

      var parts = {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
      };

      els.days.textContent = pad(parts.days);
      els.hours.textContent = pad(parts.hours);
      els.minutes.textContent = pad(parts.minutes);
      els.seconds.textContent = pad(parts.seconds);

      if (prev) {
        if (parts.seconds !== prev.seconds) {
          bump(els.seconds);
          emitTiny();
        }
        if (parts.minutes !== prev.minutes) {
          bump(els.minutes);
          emitMedium();
        }
        if (parts.hours !== prev.hours) {
          bump(els.hours);
          emitLarge();
        }
        if (parts.days !== prev.days) {
          bump(els.days);
          emitBurst();
        }
      }
      prev = parts;

      if (diff <= 0) {
        window.clearInterval(timer);
      }
    }

    tick();
    var timer = window.setInterval(tick, 1000);
  }

  /* ---------------------------- Calendar ---------------------------- */
  function initCalendar() {
    var grid = document.getElementById("calendarGrid");
    var weekdaysEl = document.getElementById("calendarWeekdays");
    if (!grid || !weekdaysEl) return;

    var weekdays = [
      "یەکشەممە",
      "دووشەممە",
      "سێشەممە",
      "چوارشەممە",
      "پێنجشەممە",
      "هەینی",
      "شەممە",
    ];
    weekdaysEl.innerHTML = weekdays
      .map(function (d) {
        return "<span>" + d + "</span>";
      })
      .join("");

    var year = 2026;
    var month = 7; // August, 0-indexed
    var firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var birthdayDay = 8;

    var html = "";
    for (var i = 0; i < firstDay; i++) {
      html += '<span class="cal-day empty"></span>';
    }
    for (var d = 1; d <= daysInMonth; d++) {
      var isBirthday = d === birthdayDay;
      html +=
        '<span class="cal-day' +
        (isBirthday ? " highlight" : "") +
        '">' +
        d +
        "</span>";
    }
    grid.innerHTML = html;
  }

  /* ---------------------------- Google Maps button ---------------------------- */
  function initMapButton() {
    var btn = document.getElementById("mapsBtn");
    if (!btn) return;
    var query = btn.dataset.query;
    if (query) {
      btn.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(query);
    }

    if (prefersReducedMotion) return;
    btn.addEventListener("click", function (e) {
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = e.clientX - rect.left - size / 2 + "px";
      ripple.style.top = e.clientY - rect.top - size / 2 + "px";
      btn.appendChild(ripple);
      ripple.addEventListener("animationend", function () {
        ripple.remove();
      });
    });
  }

  /* ---------------------------- Music player ---------------------------- */
  // Single persistent <audio> element (never duplicated, never recreated).
  // Browsers block unmuted autoplay without a user gesture, so playback is
  // deliberately deferred until the visitor's very first interaction of any
  // kind, then started exactly once and faded in — no autoplay attempt is
  // made beforehand, and nothing here re-triggers on later navigation.
  function initMusicPlayer() {
    var btn = document.getElementById("musicToggle");
    var audio = document.getElementById("bgm");
    var waveform = document.getElementById("musicWaveform");
    if (!btn || !audio) return;

    var TARGET_VOLUME = 0.4;
    var FADE_MS = 2000;
    var started = false; // guards "start playback only once"
    var fading = false;

    // Covers touch, click, tap, pointer down/move, mouse move, scroll,
    // wheel and key press — whichever fires first wins.
    var INTERACTION_EVENTS = [
      "touchstart",
      "pointerdown",
      "pointermove",
      "mousemove",
      "click",
      "scroll",
      "wheel",
      "keydown"
    ];

    audio.volume = 0;
    audio.loop = true;

    function setUIPlaying(isPlaying) {
      btn.classList.toggle("playing", isPlaying);
      if (waveform) waveform.classList.toggle("playing", isPlaying);
      btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        isPlaying ? "وەستاندنی مۆسیقا" : "لێدانی مۆسیقا"
      );
    }

    function fadeIn() {
      if (fading) return;
      fading = true;
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var progress = Math.min((ts - start) / FADE_MS, 1);
        audio.volume = TARGET_VOLUME * progress;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          fading = false;
        }
      }
      window.requestAnimationFrame(step);
    }

    function bindInteractionListeners() {
      INTERACTION_EVENTS.forEach(function (evt) {
        document.addEventListener(evt, startMusic, { passive: true });
      });
    }

    function unbindInteractionListeners() {
      INTERACTION_EVENTS.forEach(function (evt) {
        document.removeEventListener(evt, startMusic, { passive: true });
      });
    }

    // Fires on the very first interaction event, from whichever event type
    // reaches it first; every other pending listener is torn down here so
    // no later interaction (or repeated mousemove/scroll firing) can run
    // this twice.
    function startMusic() {
      if (started) return;
      started = true;
      unbindInteractionListeners();

      var playPromise = audio.play();
      if (playPromise && playPromise.then) {
        playPromise
          .then(function () {
            setUIPlaying(true);
            fadeIn();
          })
          .catch(function () {
            // Extremely rare given a real user gesture triggered this —
            // re-arm so the next interaction can retry.
            started = false;
            bindInteractionListeners();
          });
      } else {
        setUIPlaying(true);
        fadeIn();
      }
    }

    // Manual button acts purely as an optional play/pause override once the
    // automatic start has happened (or hasn't happened yet, in which case a
    // button click itself counts as the qualifying first interaction).
    btn.addEventListener("click", function () {
      if (!started) {
        startMusic();
        return;
      }
      if (audio.paused) {
        audio.play().then(function () {
          setUIPlaying(true);
        }).catch(function () {});
      } else {
        audio.pause();
        setUIPlaying(false);
      }
    });

    bindInteractionListeners();
  }

  /* ---------------------------- Music equalizer bars ---------------------------- */
  // .music-waveform is fixed with left+right insets (see CSS), so its
  // rendered width already equals "the available width" on any screen.
  // Bar width/gap are fixed (premium look must not stretch), so bar COUNT
  // is what adapts per screen size — computed here, not hardcoded in HTML.
  function initWaveform() {
    var wf = document.getElementById("musicWaveform");
    if (!wf) return;

    var BAR_WIDTH = 2.5; // px — must match .wave-bar width in CSS
    var GAP = 3; // px — must match .music-waveform gap in CSS
    var STEP = BAR_WIDTH + GAP;
    var MIN_BARS = 12;

    function randomBar() {
      var bar = document.createElement("span");
      bar.className = "wave-bar";
      bar.style.setProperty("--wdur", (0.75 + Math.random() * 0.75).toFixed(2) + "s");
      bar.style.setProperty("--wdel", (Math.random() * 0.75).toFixed(2) + "s");
      bar.style.setProperty("--wp1", (0.45 + Math.random() * 0.25).toFixed(2));
      bar.style.setProperty("--wp2", (0.3 + Math.random() * 0.2).toFixed(2));
      bar.style.setProperty("--wp3", (0.78 + Math.random() * 0.22).toFixed(2));
      return bar;
    }

    function build() {
      var available = wf.clientWidth;
      var count = Math.max(MIN_BARS, Math.floor(available / STEP));
      if (String(count) === wf.dataset.barCount) return;
      wf.dataset.barCount = String(count);

      var frag = document.createDocumentFragment();
      for (var i = 0; i < count; i++) {
        frag.appendChild(randomBar());
      }
      wf.innerHTML = "";
      wf.appendChild(frag);
    }

    build();

    var resizeTimer = null;
    window.addEventListener(
      "resize",
      function () {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(build, 200);
      },
      { passive: true }
    );
  }

  /* ---------------------------- Ending confetti burst ---------------------------- */
  function initConfetti() {
    var section = document.getElementById("ending");
    var layer = document.getElementById("confettiLayer");
    if (!section || !layer || prefersReducedMotion) return;

    var colors = ["#eecb84", "#f3b9d3", "#dcecfb", "#e8e0f8", "#cc9f4d"];

    function burst() {
      var count = 26;
      for (var i = 0; i < count; i++) {
        var piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.setProperty("--cx", Math.random() * 100 + "%");
        piece.style.setProperty(
          "--cc",
          colors[Math.floor(Math.random() * colors.length)]
        );
        piece.style.setProperty("--cdur", 2.5 + Math.random() * 2.5 + "s");
        piece.addEventListener("animationend", function () {
          this.remove();
        });
        layer.appendChild(piece);
      }
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            burst();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(section);
  }

  /* ---------------------------- Boot ---------------------------- */
  function safeInit(fn) {
    try {
      fn();
    } catch (err) {
      // A single module failing should never take the rest of the page down.
      console.error("[invitation] init failed:", fn.name, err);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    safeInit(initPreloader);
    safeInit(initAutoGuidedScroll);
    safeInit(initBubbles);
    safeInit(initHeroAtmosphere);
    safeInit(initTextcardPetals);
    safeInit(initScrollReveal);
    safeInit(initScrollEffects);
    safeInit(initScrollPerfGuard);
    safeInit(initMouseGlow);
    safeInit(initFrameTapEffect);
    safeInit(initCountdown);
    safeInit(initCalendar);
    safeInit(initMapButton);
    safeInit(initWaveform);
    safeInit(initMusicPlayer);
    safeInit(initConfetti);
  });
})();
