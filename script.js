// Liest die vier CSL-JSON-Exporte aus Zotero und die Datei mit Tags und
// Kommentaren und baut daraus die Bibliografie. Wer die Daten ändern will,
// ersetzt die Dateien im Ordner data/ – der HTML-Code bleibt gleich.

const BLOECKE = [
  { id: "1", titel: "1 – Soziologische Grundbegriffe",
    intro: "Woher die Begriffe stammen: schwache Beziehungen, Sozialkapital, Homophilie, strukturelle Löcher – und die Frage, ob Netzwerkanalyse Formen oder Bedeutungen untersucht." },
  { id: "2", titel: "2 – Vom Begriff zum Werkzeug",
    intro: "Wie aus soziologischen Begriffen Formeln, Algorithmen und Software werden, die von Inhalt und Kontext absehen und deshalb auf jedes Netzwerk passen." },
  { id: "3", titel: "3 – Übertragung in die Geisteswissenschaften",
    intro: "Was geschieht, wenn diese Werkzeuge auf Archive, Briefe und Dramen treffen – und welche Einwände die Geisteswissenschaften dabei formulieren." },
  { id: "4", titel: "4 – Zurück in die Soziologie: Daten, Kausalität, Ethik",
    intro: "Die Fragen, die in den Digital Humanities geschärft wurden, an die heutige Netzwerkforschung mit Plattformdaten gestellt." }
];

const SESSIONS = {
  3:  "Session 3: Daten und Metadaten",
  4:  "Session 4: Datenmodellierung",
  8:  "Session 8: Netzwerke",
  11: "Session 11: Machine Learning",
  10: "Session 10: Geovisualisierung",
  13: "Session 13: Data Feminism",
  14: "Session 14: FAIR und CARE"
};
const SESSION_URL = n =>
  "https://dhbern.github.io/introduction-to-dh/contents/sessions/" + String(n).padStart(2, "0") + ".html";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function autoren(item) {
  const a = (item.author || []).map(p => p.family);
  if (a.length === 0) return "o. A.";
  if (a.length === 1) return a[0];
  if (a.length === 2) return a[0] + " und " + a[1];
  return a[0] + " et al.";
}
const jahr = item => (item.issued && item.issued["date-parts"] ? item.issued["date-parts"][0][0] : "o. J.");

function zitat(item) {
  let s = esc(autoren(item)) + " (" + esc(jahr(item)) + "). <span class=\"t\">" + esc(item.title) + "</span>" + (/[?!.]$/.test(item.title) ? " " : ". ");
  if (item["container-title"]) {
    s += "<em>" + esc(item["container-title"]) + "</em>";
    if (item.volume) s += " " + esc(item.volume);
    if (item.issue) s += "(" + esc(item.issue) + ")";
    if (item.page) s += ", " + esc(item.page);
    s += ". ";
  } else if (item.publisher) {
    s += esc(item.publisher) + ". ";
  }
  if (item.DOI) s += "<a href=\"https://doi.org/" + esc(item.DOI) + "\">doi:" + esc(item.DOI) + "</a>";
  else if (item.URL) s += "<a href=\"" + esc(item.URL) + "\">Link</a>";
  return s;
}

const schluessel = item => item.DOI ? item.DOI.toLowerCase()
  : String(item.title).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
const anker = k => "e-" + k.replace(/[^a-z0-9]/g, "-");
const kurz = item => autoren(item) + " (" + jahr(item) + ")";

const filter = { typ: null, session: null };

function anwenden() {
  let sichtbar = 0;
  document.querySelectorAll("article.entry").forEach(el => {
    const ok = (!filter.typ || el.dataset.typ === filter.typ) &&
               (!filter.session || el.dataset.session === String(filter.session));
    el.classList.toggle("hidden", !ok);
    if (ok) sichtbar++;
  });
  document.querySelectorAll("section.block").forEach(sec => {
    sec.classList.toggle("hidden", !sec.querySelector("article.entry:not(.hidden)"));
  });
  document.getElementById("count").textContent =
    sichtbar + " von " + document.querySelectorAll("article.entry").length + " Einträgen";
  document.querySelectorAll("button.tag").forEach(b => {
    b.setAttribute("aria-pressed", String(filter[b.dataset.art] !== null && String(filter[b.dataset.art]) === b.dataset.wert));
  });
}

function knopf(art, wert, text) {
  const b = document.createElement("button");
  b.className = "tag"; b.type = "button"; b.textContent = text;
  b.dataset.art = art; b.dataset.wert = String(wert);
  b.addEventListener("click", () => {
    filter[art] = String(filter[art]) === String(wert) ? null : wert;
    anwenden();
  });
  return b;
}

async function start() {
  const ziel = document.getElementById("bibliografie");
  try {
    const kommentare = await (await fetch("data/kommentare.json")).json();
    const typen = new Set(), sessions = new Set();
    const daten = {}, eingehend = {};
    for (const block of BLOECKE) {
      daten[block.id] = await (await fetch("data/" + block.id + ".json")).json();
    }
    const alle = {};
    for (const b of BLOECKE) for (const it of daten[b.id]) alle[schluessel(it)] = it;
    for (const [k, v] of Object.entries(kommentare)) {
      for (const z of (v.verbindungen || [])) (eingehend[z.ziel] = eingehend[z.ziel] || []).push(k);
    }
    const link = k => alle[k] ? "<a href=\"#" + anker(k) + "\">" + esc(kurz(alle[k])) + "</a>" : "";
    for (const block of BLOECKE) {
      const items = [...daten[block.id]].sort((x, y) => jahr(x) - jahr(y));
      const sec = document.createElement("section");
      sec.className = "block"; sec.id = "block-" + block.id;
      sec.innerHTML = "<h2>" + esc(block.titel) + "</h2><p class=\"blockintro\">" + esc(block.intro) + "</p>";
      for (const item of items) {
        const key = schluessel(item);
        const k = kommentare[key] || {};
        if (k.typ) typen.add(k.typ);
        if (k.session) sessions.add(k.session);
        const raus = (k.verbindungen || []).filter(z => alle[z.ziel])
          .map(z => "<li>→ " + link(z.ziel) + ": " + esc(z.text) + "</li>").join("");
        const rein = (eingehend[key] || []).filter(q => alle[q]).map(link).join(", ");
        const art = document.createElement("article");
        art.className = "entry"; art.id = anker(key);
        art.dataset.typ = k.typ || ""; art.dataset.session = k.session || "";
        art.innerHTML =
          "<div class=\"cite\">" + zitat(item) + "</div>" +
          (k.kommentar ? "<p class=\"comment\">" + esc(k.kommentar) + "</p>" : "") +
          (raus ? "<div class=\"links\"><span class=\"lh\">Führt weiter zu</span><ul>" + raus + "</ul></div>" : "") +
          (rein ? "<div class=\"links\"><span class=\"lh\">Wird aufgegriffen von</span> " + rein + "</div>" : "") +
          "<div class=\"meta\">" +
          (k.typ ? "<span class=\"pill\">" + esc(k.typ) + "</span>" : "") +
          (k.session ? "Kursbezug: <a href=\"" + SESSION_URL(k.session) + "\">" + esc(SESSIONS[k.session] || "Session " + k.session) + "</a>" : "") +
          "</div>";
        sec.appendChild(art);
      }
      ziel.appendChild(sec);
    }
    const ft = document.getElementById("filter-typ"), fs = document.getElementById("filter-session");
    [...typen].sort().forEach(t => ft.appendChild(knopf("typ", t, t)));
    [...sessions].sort((a, b) => a - b).forEach(n => fs.appendChild(knopf("session", n, SESSIONS[n] || "Session " + n)));
    anwenden();
  } catch (e) {
    ziel.innerHTML = "<p>Die Daten konnten nicht geladen werden. Lokal per Doppelklick geöffnet funktioniert die Seite nicht; online auf GitHub Pages schon.</p>";
    console.error(e);
  }
}
start();
