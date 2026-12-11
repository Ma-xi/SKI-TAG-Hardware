// Kapitel-Leiste: läuft oben auf jeder Kapitelseite mit.
// Links zurück, in der Mitte alle Kapitel zum Aufklappen, rechts weiter.
// Neues Kapitel fertig? Hier bei KAPITEL die Datei eintragen, sonst nichts.
(function () {
  var KAPITEL = [
    ["Grundlagen", [
      ["01", "Der Chip in einer Minute", "kapitel-01.html"],
      ["02", "Anforderungen", "kapitel-02.html"],
      ["03", "Elektronik-Wissen", "kapitel-03.html"]]],
    ["Der Chip", [
      ["04", "Blockschaltbild", "kapitel-04.html"],
      ["05", "Die Bauteile einzeln", "kapitel-05.html"],
      ["06", "Entscheidungen", "kapitel-06.html"],
      ["07", "Schaltplan", "kapitel-07.html"],
      ["08", "Die Platine", "kapitel-08.html"]]],
    ["Energie", [
      ["09", "Akku und Laufzeit bei Kälte", "kapitel-09.html"],
      ["10", "Laden", "kapitel-10.html"]]],
    ["Bedienung und Software", [
      ["11", "Knopf und SOS", "kapitel-11.html"],
      ["12", "LED und Vibration", "kapitel-12.html"],
      ["13", "Firmware", "kapitel-13.html"],
      ["14", "Firmware aufspielen"]]],
    ["Gehäuse und Bauen", [
      ["15", "Gehäuse", "kapitel-15.html"],
      ["16", "Werkzeug und sicheres Löten", "kapitel-16.html"],
      ["17", "Bauanleitung Chip", "kapitel-17.html"],
      ["3D", "Bauplan in 3D", "bau.html"],
      ["18", "Bauanleitung Ladebox"]]],
    ["Prüfen und Zusammenarbeit", [
      ["19", "Tests"],
      ["20", "Schnittstelle zum Netzwerk"],
      ["21", "Risiken"],
      ["22", "Material und Kosten"],
      ["23", "Nächste Schritte"]]],
    ["Anhang", [
      ["A", "Glossar, Fehlersuche, Quellen"]]]
  ];

  function bauen() {
    var blatt = document.querySelector(".blatt");
    if (!blatt || document.querySelector(".kap-leiste")) return;
    var hier = (location.pathname.split("/").pop() || "index.html").toLowerCase();

    // Nur echte Kapitel (mit Nummer) zum Blättern, der 3D-Bauplan bleibt in der Liste
    var alle = [], aktuell = -1;
    KAPITEL.forEach(function (g) { g[1].forEach(function (k) { if (k[2] && /^\d+$/.test(k[0])) alle.push(k); }); });
    alle.forEach(function (k, i) { if (k[2] === hier) aktuell = i; });
    var jetzt = aktuell >= 0 ? alle[aktuell] : null;

    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function pfeil(k, richtung) {
      if (!k) return '<span class="kl-pfeil leer" aria-hidden="true"></span>';
      var zeichen = richtung === "zurueck" ? "‹" : "›";
      var text = richtung === "zurueck" ? "Voriges Kapitel" : "Nächstes Kapitel";
      return '<a class="kl-pfeil" href="' + k[2] + '" aria-label="' + text + ': ' + esc(k[0] + " " + k[1]) + '" title="' + esc(k[0] + " " + k[1]) + '">' +
        (richtung === "zurueck" ? '<span aria-hidden="true">' + zeichen + '</span><span class="kl-nr">' + k[0] + '</span>' : '<span class="kl-nr">' + k[0] + '</span><span aria-hidden="true">' + zeichen + '</span>') + '</a>';
    }

    var liste = KAPITEL.map(function (g) {
      return '<div class="kl-gruppe"><p class="kl-titel">' + esc(g[0]) + '</p><ul>' + g[1].map(function (k) {
        var inhalt = '<span class="kl-nr">' + k[0] + '</span><span>' + esc(k[1]) + '</span>';
        if (!k[2]) return '<li><span class="kl-eintrag kommt" title="kommt noch">' + inhalt + '<small>kommt noch</small></span></li>';
        var ist = k[2] === hier;
        return '<li><a class="kl-eintrag' + (ist ? ' ist' : '') + '" href="' + k[2] + '"' + (ist ? ' aria-current="page"' : '') + '>' + inhalt + '</a></li>';
      }).join("") + '</ul></div>';
    }).join("");

    var nav = document.createElement("nav");
    nav.className = "kap-leiste";
    nav.setAttribute("aria-label", "Kapitel");
    nav.innerHTML =
      '<div class="kl-zeile">' +
        '<a class="kl-start" href="index.html" title="Startseite" aria-label="Startseite"><svg width="18" height="18" viewBox="0 0 22 22" aria-hidden="true"><rect x="1" y="1" width="20" height="20" rx="5" fill="var(--signal)"/><circle cx="11" cy="11" r="4.5" fill="none" stroke="#fff" stroke-width="2"/></svg></a>' +
        pfeil(aktuell > 0 ? alle[aktuell - 1] : null, "zurueck") +
        '<button class="kl-knopf" type="button" aria-expanded="false" aria-controls="kl-liste">' +
          '<span class="kl-jetzt">' + (jetzt ? '<span class="kl-nr">' + jetzt[0] + '</span><span class="kl-name">' + esc(jetzt[1]) + '</span>' : '<span class="kl-name">Alle Kapitel</span>') + '</span>' +
          '<span class="kl-auf" aria-hidden="true">▾</span></button>' +
        pfeil(aktuell >= 0 && aktuell < alle.length - 1 ? alle[aktuell + 1] : null, "weiter") +
      '</div>' +
      '<div class="kl-liste" id="kl-liste" hidden>' + liste + '</div>';
    document.body.insertBefore(nav, document.body.firstChild);

    var knopf = nav.querySelector(".kl-knopf"), panel = nav.querySelector(".kl-liste");
    function zu() { panel.hidden = true; knopf.setAttribute("aria-expanded", "false"); }
    function auf() {
      panel.hidden = false; knopf.setAttribute("aria-expanded", "true");
      var ist = panel.querySelector(".ist"); if (ist) ist.focus({ preventScroll: true });
    }
    knopf.addEventListener("click", function () { panel.hidden ? auf() : zu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { zu(); knopf.focus(); } });
    document.addEventListener("click", function (e) { if (!panel.hidden && !nav.contains(e.target)) zu(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bauen);
  else bauen();
})();
