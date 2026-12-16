# Das Geheimnis hinter der Tür

Eine statische Rätsel-Website mit vier anspruchsvolleren Stationen und einem digitalen Escape-Room-Gutschein. Sie benötigt weder einen Build-Schritt noch zusätzliche Pakete.

Der Einstieg führt über eine animierte Tür zum ersten Rätsel. Bei aktivierter Einstellung „Bewegung reduzieren“ wird die Tür ohne Animation geöffnet.

## Lokal ansehen

Öffne `index.html` in einem Browser. Die Schriftarten werden von Google Fonts geladen; ohne Internetverbindung verwendet die Seite Ersatzschriften.

## Druckkarte für die Eltern

Öffne `karte.html` und drucke die Vorlage im A4-Hochformat mit 100&nbsp;% Skalierung. Die A6-Karte wird mittig platziert und kann entlang des Kartenrands ausgeschnitten werden. Der QR-Code wird aus `qr_code.svg` eingebunden.

## Gutschein personalisieren

Öffne `script.js` und passe am Anfang die drei Texte in `voucher` an:

- `title`: Überschrift auf dem Gutschein
- `message`: Einladungstext
- `from`: Absender

Die Rätsel samt Lösungen und gestuften Hinweisen stehen direkt darunter im Array `puzzles`.

## Auf GitHub Pages veröffentlichen

1. Erstelle auf GitHub ein Repository und lade die Dateien aus diesem Ordner hoch.
2. Öffne im Repository **Settings → Pages**.
3. Wähle unter **Build and deployment** die Option **Deploy from a branch**.
4. Wähle den Branch `main` und als Ordner `/(root)`, dann speichere.
5. Nach dem Deployment zeigt GitHub Pages die veröffentlichte URL in den Pages-Einstellungen an.

Die Seite ist statisch und benötigt keinen Server. Nach dem letzten Rätsel zählt die Seite von drei herunter und enthüllt den Gutschein mit Konfetti. Über **Gutschein herunterladen** wird eine PDF-Datei erstellt und direkt heruntergeladen, die anschließend gedruckt werden kann.
