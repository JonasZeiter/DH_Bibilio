# Netzwerkanalyse in der Soziologie

Kommentierte Bibliografie mit 23 Titeln zu den soziologischen Grundlagen der Netzwerkanalyse als Methode der Digital Humanities.
Entstanden als Leistungsnachweis im Kurs «Introduction to Digital Humanities» (HS 2026) an der Universität Bern.

Autor: Jonas Zeiter

**Website:** https://jonaszeiter.github.io/DH_Bibilio/

## Aufbau

| Datei / Ordner | Inhalt |
|---|---|
| `index.html` | Startseite mit dem roten Faden, dem Netzwerk und der Bibliografie |
| `about.html` | Dokumentation des Workflows und des KI-Einsatzes |
| `reflexion.html`, `Reflexion_DH.docx` | Reflexion zum Leistungsnachweis |
| `script.js`, `style.css` | Darstellung der Bibliografie |
| `data/1.json` bis `data/4.json` | Export der vier Zotero-Sammlungen als CSL JSON |
| `data/kommentare.json` | Kommentare, Typ, Kursbezug und Verbindungen zwischen den Einträgen |
| `data/netzwerk/` | Knoten- und Kantentabelle sowie GEXF-Datei für Gephi |
| `img/netzwerk.png` | Netzwerkbild aus Gephi |

Die Daten sind von der Darstellung getrennt. Die Website liest die JSON-Dateien ein und baut daraus die Bibliografie auf.

## Lokal ansehen

Die Seite lädt die Daten per JavaScript und funktioniert deshalb nicht, wenn man `index.html` direkt im Browser öffnet.
Stattdessen im Ordner einen kleinen Server starten:

```
python -m http.server
```

und dann im Browser die Adresse `localhost:8000` eingeben. Das funktioniert nur, solange der Server läuft.

## Lizenz

Kommentare, Texte und Netzwerkdaten stehen unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de).
Die bibliografischen Metadaten stammen aus Zotero bzw. Crossref.

## Einsatz von KI

Bei der Programmierung der Website und beim Erstellen der Netzwerkdateien hat Claude (Anthropic) geholfen.
Was genau die KI gemacht hat, steht auf der About-Seite.
