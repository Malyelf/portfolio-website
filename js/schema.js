/* Kleine eigene Skriptdatei für den Umschalter zwischen hellem und dunklem Design.
   Sie liest und schreibt genau einen Schlüssel in localStorage: „schema“ mit dem Wert
   „hell“ oder „dunkel“. Sie überträgt nichts, setzt kein Cookie und greift nicht auf
   das Netzwerk zu. Ohne JavaScript bleibt der Umschalter verborgen und die Seite folgt
   der Geräteeinstellung. */
(function () {
  'use strict';

  // Gespeicherte Auswahl sofort anwenden, also noch vor dem ersten Zeichnen.
  // Jeder Fehler beim Zugriff auf localStorage wird abgefangen (z. B. gesperrter Speicher).
  try {
    var gespeichert = window.localStorage.getItem('schema');
    if (gespeichert === 'hell' || gespeichert === 'dunkel') {
      document.documentElement.setAttribute('data-schema', gespeichert);
    }
  } catch (fehler) {
    // Ohne Speicher gilt weiterhin die Geräteeinstellung.
  }

  var knopf = null;

  // Das gerade wirksame Schema: gesetztes Attribut, sonst die Geräteeinstellung.
  function aktuellesSchema() {
    var gesetzt = document.documentElement.getAttribute('data-schema');
    if (gesetzt === 'hell' || gesetzt === 'dunkel') { return gesetzt; }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'hell' : 'dunkel';
  }

  // Beschriftung und Zustand des Knopfs an das aktuelle Schema anpassen.
  // aria-pressed sagt, ob das helle Design eingeschaltet ist; der Name nennt das Ziel.
  function zeigeZustand() {
    if (!knopf) { return; }
    var dunkel = aktuellesSchema() === 'dunkel';
    var text = dunkel ? 'Helles Design einschalten' : 'Dunkles Design einschalten';
    knopf.setAttribute('aria-label', text);
    knopf.setAttribute('title', text);
    knopf.setAttribute('aria-pressed', dunkel ? 'false' : 'true');
  }

  // Umschalten: Attribut setzen, Zustand anzeigen, dann die Auswahl lokal merken.
  function umschalten() {
    var neu = aktuellesSchema() === 'dunkel' ? 'hell' : 'dunkel';
    document.documentElement.setAttribute('data-schema', neu);
    zeigeZustand();
    try {
      window.localStorage.setItem('schema', neu);
    } catch (fehler) {
      // Schlägt das Speichern fehl, bleibt das Attribut für diese Seite wirksam.
    }
  }

  function starten() {
    knopf = document.getElementById('schema-knopf');
    if (!knopf) { return; }
    knopf.removeAttribute('hidden');
    zeigeZustand();
    knopf.addEventListener('click', umschalten);

    // Ändert sich die Geräteeinstellung, ohne dass eine Auswahl getroffen wurde,
    // den Zustand des Knopfs neu anzeigen.
    try {
      var abfrage = window.matchMedia('(prefers-color-scheme: light)');
      if (abfrage.addEventListener) {
        abfrage.addEventListener('change', function () {
          if (!document.documentElement.hasAttribute('data-schema')) { zeigeZustand(); }
        });
      }
    } catch (fehler) {
      // Ältere Browser ohne addEventListener: dann bleibt der Zustand beim Laden.
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', starten);
  } else {
    starten();
  }
})();
