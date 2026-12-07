/* Kleine eigene Skriptdatei der Portfolio-Website.
   Nur Darstellung: Einblenden beim Scrollen und Markierung im Inhaltsverzeichnis.
   Keine Bibliotheken, kein Netzwerkzugriff, keine Speicherung im Browser, keine Cookies.
   Ohne JavaScript ist die Seite vollständig lesbar und bedienbar. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) { return; }

  // Inhaltsverzeichnis: den Abschnitt markieren, der gerade gelesen wird
  var verweise = document.querySelectorAll('.verzeichnis a[href^="#"]');
  if (verweise.length) {
    var nachId = {};
    var ziele = [];
    Array.prototype.forEach.call(verweise, function (a) {
      var ziel = document.getElementById(a.getAttribute('href').slice(1));
      if (ziel) { nachId[ziel.id] = a; ziele.push(ziel.closest('section') || ziel); }
    });
    var sichtbar = {};
    var markieren = function () {
      var erster = null;
      ziele.forEach(function (z) {
        var id = (z.querySelector('h2[id]') || z).id;
        if (sichtbar[id] && !erster) { erster = id; }
      });
      if (!erster) { return; }
      Array.prototype.forEach.call(verweise, function (a) { a.removeAttribute('aria-current'); });
      nachId[erster].setAttribute('aria-current', 'true');
    };
    var leser = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        sichtbar[(e.target.querySelector('h2[id]') || e.target).id] = e.isIntersecting;
      });
      markieren();
    }, { rootMargin: '-20% 0px -55% 0px' });
    ziele.forEach(function (z) { leser.observe(z); });
  }

  // Einblenden beim Scrollen; entfällt bei „Bewegung reduzieren“
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var teile = document.querySelectorAll(
    '.abschnitt, .kachel, .lesespalte > section, .zahlenband li, .kurzfassung, .zeitstrahl > li, .kette li, .bausteine li');
  var hoehe = window.innerHeight;
  var zeiger = new IntersectionObserver(function (eintraege) {
    eintraege.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('da'); zeiger.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  Array.prototype.forEach.call(teile, function (t, i) {
    // Was beim Laden schon im Bild ist, bleibt stehen (kein Flackern im Einstieg)
    if (t.getBoundingClientRect().top < hoehe * 0.9) { return; }
    t.classList.add('ein');
    t.style.transitionDelay = (i % 4) * 60 + 'ms';
    zeiger.observe(t);
  });
  // Sicherung: Ziel eines Sprungs (Anker, Tastatur) sofort zeigen
  document.addEventListener('focusin', function (e) {
    var t = e.target.closest ? e.target.closest('.ein') : null;
    while (t) { t.classList.add('da'); t = t.parentElement ? t.parentElement.closest('.ein') : null; }
  });
})();
