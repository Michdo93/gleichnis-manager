const $ = (id) => document.getElementById(id),
  box = $("game"),
  rand = (n) => Math.floor(Math.random() * n),
  pick = (a) => a[rand(a.length)];
const btn = (label, action) =>
  '<button onclick="' + action + '">' + label + "</button>";
function show(html) {
  box.innerHTML = html;
}
let timer, frame;
function stop() {
  clearInterval(timer);
  cancelAnimationFrame(frame);
  document.onkeyup = document.onkeydown = null;
}
function finish(title, details, score) {
  stop();
  let record = "";
  if (score != null)
    try {
      const key = location.pathname + "-best",
        best = Math.max(score, Number(localStorage.getItem(key) || 0));
      localStorage.setItem(key, best);
      record = "<p>Punkte · " + score + " &nbsp; Rekord · " + best + "</p>";
    } catch {}
  show(
    "<h2>" + title + "</h2>" + details + record + btn("Noch einmal", "start()"),
  );
}
let year, stock, capacity, trust, harvest, need, shared, note;
function start() {
  year = 1;
  stock = 0;
  capacity = 60;
  trust = 60;
  shared = 0;
  note = "Ein Ausbau kostet 5 Korn und schafft 35 Plätze.";
  annual();
}
function annual() {
  harvest = year <= 7 ? 36 + rand(7) : 2 + rand(4);
  need = year <= 7 ? 16 : 20;
  show(
    "<b>Jahr " +
      year +
      " / 14 · " +
      (year <= 7 ? "Überfluss" : "Hungersnot") +
      "</b><h2>🌾 " +
      stock +
      " / " +
      capacity +
      ' Korn</h2><meter min="0" max="' +
      capacity +
      '" value="' +
      stock +
      '"></meter><p>Vertrauen ' +
      trust +
      " / 100 · Ernte +" +
      harvest +
      "</p><p>" +
      note +
      "</p><label>Verteilen · Bedarf " +
      need +
      '<input type="range" min="0" max="' +
      Math.min(need + 5, stock + harvest) +
      '" value="' +
      Math.min(need, stock + harvest) +
      '" id="give" oninput="preview()"></label><label><input id="build" type="checkbox" onchange="preview()"> Speicher ausbauen (5 Korn)</label><p id="estimate"></p><button id="next" onclick="advance()">Jahr abschließen</button>',
  );
  preview();
}
function preview() {
  const give = +$("give").value,
    cost = $("build").checked ? 5 : 0,
    rest = stock + harvest - give - cost,
    room = capacity + (cost ? 35 : 0);
  $("estimate").textContent =
    give +
    " Korn verteilen · " +
    (rest < 0
      ? "Korn fehlt"
      : Math.min(room, rest) +
        " einlagern · Verlust " +
        Math.max(0, rest - room));
  $("next").disabled = rest < 0;
  return { give, cost, rest, room };
}
function advance() {
  const { give, cost, rest, room } = preview();
  if (rest < 0) return;
  capacity = room;
  stock = Math.min(room, rest);
  shared += give;
  const change = give >= need ? 2 + give - need : 4 * (give - need);
  trust = Math.min(100, trust + change);
  note =
    "Vorjahr · Vertrauen " +
    (change >= 0 ? "+" : "") +
    change +
    " · Verlust " +
    (rest - stock);
  if (trust <= 0)
    return finish(
      "Das Vertrauen ist verloren",
      "Im Jahr " + year + " endet deine Amtszeit.",
      shared,
    );
  if (++year === 15)
    return finish(
      "Die Hungersnot ist vorbei",
      shared + " Korn verteilt · Vertrauen " + trust + " · Reserve " + stock,
      shared + trust + stock,
    );
  annual();
}
