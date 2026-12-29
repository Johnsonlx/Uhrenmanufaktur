# Achtschlag

Eine mechanische Uhr in 3D. Sie zeigt die echte Zeit, zerlegt sich beim Scrollen und lässt sich selbst zusammenstellen.

**Ansehen:** https://johnsonlx.github.io/Uhrenmanufaktur/

## Ändern und veröffentlichen
Texte stehen in `quelle/index.html`, Farben und Schriften in `quelle/stil.css`.

```
npm install
npm run build
```

Der fertige Stand liegt danach in `seite/`. Sein Inhalt gehört auf den Zweig `gh-pages`, GitHub Pages zeigt ihn dann an.

Die Seite setzt keine Cookies, speichert nichts und lädt nichts von fremden Servern. Suchmaschinen sind noch ausgesperrt (`noindex` in `quelle/index.html`).

## Aufbau
`quelle/modell.js` baut die Uhr aus Maßen in Millimetern, `quelle/app.js` steuert Kamera, Zerlegung, Werk und Auswahl. Farben stehen oben in `app.js` unter `WAHL`.
Achtschlag ist eine erfundene Marke. 3D-Darstellung: [three.js](https://threejs.org), MIT.

Schriften: SIL Open Font License 1.1, vom eigenen Server geladen.
