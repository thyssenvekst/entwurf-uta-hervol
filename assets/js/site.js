/* Uta Hervol, Entwurf 2026. Ein Moment pro Seite, alles andere ruht.
   Ohne JavaScript ist alles sichtbar: GSAP setzt Startzustände erst, wenn es läuft. */
(function () {
  "use strict";

  // Datum im Informationsblock, wie in jedem Brief
  var datum = document.querySelectorAll("[data-datum]");
  if (datum.length) {
    var heute = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
    datum.forEach(function (el) {
      el.textContent = heute;
      var dt = el.previousElementSibling;
      el.hidden = false;
      if (dt) dt.hidden = false;
    });
  }

  // Rückantwort (Kontakt): reine Gestaltung, sendet nichts.
  var knopf = document.querySelector("[data-rueckantwort-knopf]");
  var meldung = document.querySelector("[data-rueckantwort-meldung]");
  if (knopf && meldung) {
    knopf.addEventListener("click", function () {
      meldung.hidden = false;
    });
  }

  if (!window.gsap) return;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (ST) gsap.registerPlugin(ST);

  var bogen = document.querySelector("[data-bogen]");
  var punkt = document.querySelector("[data-punkt]");
  var introGespielt = false;
  var mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", function () {
    // 1. Einmal pro Seitenaufruf: Das Blatt legt sich auf den Tisch, dann wird der Punkt gesetzt.
    //    Kein Wiederholen bei Größenänderung oder Drehen.
    if (!introGespielt) {
      introGespielt = true;
      var breit = window.matchMedia("(min-width: 1024px)").matches;
      var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (bogen && breit) {
        tl.from(bogen, { y: 8, duration: 0.7, clearProps: "transform" }, 0)
          .fromTo(bogen, { "--hub": 1 }, { "--hub": 0, duration: 0.7 }, 0);
      }
      if (punkt) {
        tl.from(punkt, { y: -6, duration: 0.3, ease: "power3.out", clearProps: "transform" }, 0.3);
      }
      // Im Hintergrund geladen oder Bildaufbau angehalten: spätestens nach 1,5 s im Endzustand.
      if (document.visibilityState !== "visible") tl.progress(1);
      setTimeout(function () { if (tl.progress() < 1) tl.progress(1); }, 1500);
    }

    // 2. Die Anstreichung: ein roter Strich unter die belegten Schwerpunkte.
    //    Einmal gezogen, nie wieder gelöscht; schon sichtbare Striche bleiben, wie CSS sie zeigt.
    if (ST) {
      gsap.utils.toArray("[data-strich]").forEach(function (el, i) {
        if (ST.isInViewport(el, 0.1)) return;
        gsap.fromTo(
          el,
          { backgroundSize: "0% 2px" },
          {
            backgroundSize: "100% 2px",
            duration: 0.5,
            ease: "power2.inOut",
            delay: i * 0.18,
            scrollTrigger: { trigger: el, start: "top 72%", once: true }
          }
        );
      });
    }
  });
})();
