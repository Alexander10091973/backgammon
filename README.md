# Backgammon im Holzlook

- `web/index.html`: das komplette Spiel in einer Datei (gegen Bot Leicht/Stark, 2 Spieler an einem Gerät oder online). Einfach im Browser öffnen.
- Online spielen: **https://alexander10091973.github.io/backgammon/** (wird bei jedem Push auf `main` per GitHub Actions veröffentlicht).
- `android/`: schlanke WebView-App, die `web/index.html` lädt. Bauen auf Debian/Ubuntu:
  `apt install android-sdk-build-tools android-sdk-platform-23 dalvik-exchange apksigner zipalign` und dann `android/build.sh`.
  Ergebnis: `android/build/Backgammon.apk`. Der Signierschlüssel wird beim ersten Build erzeugt und nicht eingecheckt.

## Als App installieren

Auf Handys steht im Menü immer der Knopf *App installieren*. Er zeigt je nach Gerät die direkte Installation, die Schritte für Safari und auf Android zusätzlich die APK.
Diese Web-App (`web/manifest.webmanifest`, `web/sw.js`, `web/icons/`) lädt beim Start immer die neueste Webseite und braucht
deshalb keine eigenen Updates: ein Push auf `main` genügt. Ohne Internet startet die zuletzt geladene Version.

## Android-APK herunterladen

Android-Browser bekommen unter *App installieren* auch die APK angeboten. Sie ist eine eigene App und aktualisiert sich **nicht** von selbst.
Die Datei liegt in `downloads/Backgammon.apk` und wird mit der Seite veröffentlicht: nach jedem APK-Build
(immer mit demselben Signierschlüssel, sonst klappt kein Update) dorthin kopieren.

## Sprachen

Das Spiel kann Deutsch, Englisch, Italienisch, Französisch, vereinfachtes Chinesisch und Koreanisch (Umschalter oben rechts und im Menü, die Wahl wird gespeichert).
Neue Sprache: in `web/index.html` im Objekt `I18N` einen Block wie `en:{...}` kopieren, das Kürzel ändern (z. B. `es`)
und die Texte übersetzen. `name`, `short` und `loc` (Datumsformat, z. B. `es-ES`) setzen. Fehlende Texte fallen auf Deutsch zurück;
Auswahlliste und Menü-Knöpfe erscheinen automatisch.

## Online-Modus

Menü → *Online spielen* → *Raum eröffnen*. Es gibt einen 5-stelligen Raumcode, einen Spieler-Link und einen Zuschauer-Link.
Wer den Raum eröffnet, spielt Weiß; wer den Spieler-Link öffnet, spielt Schwarz. Beliebig viele weitere können über den
Zuschauer-Link (oder wenn beide Plätze belegt sind) nur zuschauen. Das Gerät, das den Raum eröffnet hat, muss die Seite offen lassen.
Bricht die Verbindung ab, kann man mit *Neu verbinden* wieder in denselben Raum.

Technik: direkte Verbindung von Gerät zu Gerät (WebRTC), vermittelt über den kostenlosen PeerJS-Server (PeerJS 1.5.5 ist eingebettet).
Kein eigener Server nötig.

## Ergebnisse

Unter *Ergebnisse* gibt es drei Listen:
- **Dieses Gerät**: alle Spiele auf diesem Gerät, nur lokal gespeichert.
- **Räume**: Online-Spiele aus Räumen, in denen dieses Gerät mitgespielt hat. Der Host würfelt einen geheimen Schlüssel, lädt jedes Ergebnis
  hoch und schickt den Schlüssel dem Mitspieler; ohne Schlüssel ist nichts lesbar. Ohne Netz wird später nachgetragen.
- **Gesamt**: nur Ergebnisse, die der Host veröffentlicht hat. Zurückziehen können beide Spieler.

Technik: Firebase Realtime Database (REST, ohne Anmeldung). Die Adresse steht in `DB` in `web/index.html`; ist sie leer, gibt es nur die lokale Liste.
Die Adresse ist kein Geheimnis, den Schutz übernehmen die Regeln in `database.rules.json`. Nach Änderungen den Text in der Firebase-Konsole
unter *Regeln* ersetzen und veröffentlichen. Test: `tests/rules.test.mjs`.
Grenze: Ohne Anmeldung könnte jemand mit Technikkenntnis erfundene Ergebnisse in die Gesamtliste schreiben, fremde Räume aber weder lesen noch ändern.

## Lizenzen

Würfelgeräusche: „Casino Audio“ von Kenney (www.kenney.nl), Lizenz CC0 (Public Domain), eingebettet in `web/index.html`.
