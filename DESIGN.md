# DESIGN.md — AK Automobile (Gebrauchtwagenhandel)

> Diese Datei beschreibt das Aussehen der Webseite. Wer (Mensch oder KI) etwas an der Seite baut, hält sich an diese Regeln, damit alles einheitlich bleibt.
> Stand: 18.12.2026. Beschrieben ist das **neue Design aus PR #1** („Neues Design, Logo und Netlify-Setup“, Datei `css/styles.css` dort). Solange PR #1 nicht übernommen ist, zeigt die Seite noch das alte Design (Marineblau `#1B3A5C` + Orange `#E8722A`, Schrift Inter).

## 1. Stimmung und Stil

- **Dunkel, kraftvoll, seriös.** Tiefes Nachtblau-Anthrazit mit einem Signal-Orange als Akzent, dazu helle, ruhige Flächen.
- Wirkt wie ein moderner, vertrauenswürdiger Autohändler: klar, aufgeräumt, große Fahrzeugfotos.

## 2. Farben

| Rolle | Name | Wert | Wofür |
|---|---|---|---|
| Dunkel | Nachtblau | `#0E1726` | Kopfbereich, dunkle Abschnitte, Überschriften |
| Dunkel 2 | Schiefer | `#172235` | Karten auf dunklem Grund |
| Dunkel 3 | Stahlblau | `#22314A` | Hover, Linien auf dunkel |
| Akzent | Signal-Orange | `#F05A28` | Buttons, Preise, Hervorhebungen |
| Akzent dunkel | Rostorange | `#D4461A` | Button beim Drüberfahren |
| Akzent hell | Pfirsich | `#FFEDE5` | Hinterlegungen, Badges |
| Hell | Papier | `#F6F5F2` | helle Abschnitte |
| Weiß | Weiß | `#FFFFFF` | Seitenhintergrund, Karten |
| Linie | Kiesel | `#E4E2DC` | Trennlinien, Ränder |
| Status | Grün / Rot | `#1F9D57` / `#C0392B` | verfügbar / verkauft |

## 3. Schriften (lokal eingebunden, keine Google-Verbindung nötig)

| Einsatz | Schrift | Hinweis |
|---|---|---|
| Überschriften | **Archivo** | kräftig, eng gesetzt (Buchstabenabstand −0,02 em), Zeilenhöhe 1,1 |
| Fließtext, Buttons | **Manrope** | klar, modern, Zeilenhöhe 1,65 |

## 4. Formen, Abstände, Schatten

- Ecken: Karten 18 px, kleinere Elemente 10 px.
- Schatten leicht bläulich (aus dem Nachtblau), Karten mit sanftem Schwebe-Schatten.
- Seitenbreite max. 1240 px, Navigationsleiste 76 px hoch.
- Fokus-Rahmen: 3 px Signal-Orange.

## 5. Bausteine

- **Button primär:** Signal-Orange gefüllt, weiße Schrift. **Button sekundär:** Rahmen oder dunkel gefüllt.
- **Fahrzeugkarte:** großes Foto, Marke/Modell in Archivo, Preis in Orange, Eckdaten (Baujahr, km, Kraftstoff) als kleine Chips.
- **Fahrzeug-Detailfenster** (Modal) mit Bildergalerie und Anfrage-Button.
- **Logo:** `assets/logo.svg` (hell/dunkel-Varianten), Bildzeichen `logo-mark.svg`.

## 6. Bewegung

Weiche Übergänge mit `--ease-out` (schnell starten, sanft auslaufen). Nichts Verspieltes.

## 7. Regeln

- Kontaktdaten und Bewertungen auf der Seite sind noch Platzhalter, nicht als echt darstellen.
- Kontakt über Frage-Funnel statt langem Formular (Standard für neue Seiten), kein WhatsApp.
- Neue Farben nur aus der Tabelle oben.

## 8. Technik

Reines HTML/CSS/JavaScript (statisch) · Fahrzeugdaten über Supabase · Hosting künftig Netlify.
