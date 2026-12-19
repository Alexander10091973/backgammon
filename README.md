# Backgammon im Holzlook

- `web/index.html`: das komplette Spiel in einer Datei (gegen Bot Leicht/Stark oder 2 Spieler an einem Gerät). Einfach im Browser öffnen.
- `android/`: schlanke WebView-App, die `web/index.html` lädt. Bauen auf Debian/Ubuntu:
  `apt install android-sdk-build-tools android-sdk-platform-23 dalvik-exchange apksigner zipalign` und dann `android/build.sh`.
  Ergebnis: `android/build/Backgammon.apk`. Der Signierschlüssel wird beim ersten Build erzeugt und nicht eingecheckt.

## Sprachen

Das Spiel kann Deutsch, Englisch und Italienisch (Umschalter oben rechts und im Menü, die Wahl wird gespeichert).
Neue Sprache: in `web/index.html` im Objekt `I18N` einen Block wie `en:{...}` kopieren, das Kürzel ändern (z. B. `fr`)
und die Texte übersetzen. `name`, `short` und `loc` (Datumsformat, z. B. `fr-FR`) setzen. Fehlende Texte fallen auf Deutsch zurück;
Auswahlliste und Menü-Knöpfe erscheinen automatisch.
