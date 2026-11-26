# SQL Boxengasse

Interaktive Lern-Webapp für den Einstieg in SQL: Abfragen verstehen (Animationen, Labore) und üben
(Übungen mit Prüfen/Lösung). Alle Beispiele verwenden die **Formel1DB** (Saisonen 2023/2024; Ergebnisse,
Rundenzeiten und Boxenstopps sind zufällig erzeugte Beispieldaten).

> **Hinweis: fiktive Übungsdaten – kein offizielles Angebot**
>
> Die Namen von Fahrern, Teams und Strecken orientieren sich an der Realität. **Ergebnisse, Platzierungen, Punkte,
> Ausfälle, Rundenzeiten und Boxenstopps sind zufällig erzeugt** und entsprechen nicht den tatsächlichen Rennen.
> Dieses Projekt ist Unterrichtsmaterial und steht in **keiner Verbindung** zur Formula One Group,
> zu den Teams oder Fahrern. „Formel 1“, Team- und Streckennamen werden nur beschreibend verwendet; alle Marken
> gehören ihren jeweiligen Inhabern. Es werden keine Logos oder offiziellen Grafiken verwendet.

## Starten

- `index.html` im Browser öffnen (Doppelklick genügt, `file://` funktioniert) **oder**
- in VS Code mit der Extension *Live Server* → `http://127.0.0.1:5500/.../index.html`

Keine Installation, kein Build, keine externen Requests – die App läuft komplett offline.

## Deployment (GitHub Pages)

Die App wird direkt aus dem Branch `main` veröffentlicht – ohne Build-Schritt.

1. Angaben in `impressum.html` prüfen (Offenlegung nach § 25 MedienG: Name und Wohnort des Medieninhabers).
2. Repository auf GitHub anlegen (öffentlich) und `main` pushen.
3. **Settings → Pages → Build and deployment**: *Source* = „Deploy from a branch“, *Branch* = `main`, Ordner `/ (root)`.
4. Nach ca. 1 Minute ist die App unter `https://<benutzer>.github.io/<repo>/` erreichbar.

Jeder weitere Push auf `main` aktualisiert die Seite automatisch.

- `.nojekyll` schaltet die Jekyll-Verarbeitung von GitHub Pages ab, die Dateien werden unverändert ausgeliefert.
- Alle Pfade sind relativ, die App funktioniert daher auch im Unterordner `/<repo>/`.
- **Nicht ins Repo:** Musterlösungen für Prüfungen und echte Schul- oder Personendaten (siehe `.gitignore`).
  Die Lösungen der Übungen dieser App stehen bewusst im JavaScript und sind damit öffentlich.
- Offline-Variante für die Klasse: auf GitHub *Code → Download ZIP*, entpacken, `index.html` öffnen.

## Kapitel

| Nr | Seite | Thema | Inhalt | Übungen |
|---|---|---|---|---|
| 01 | `filter.html` | Filtern (`WHERE`) | WHERE-Prüfstelle (Animation), Operatoren, AND/OR, NULL, Filter-Werkstatt, Funktionen & berechnete Spalten, DISTINCT | 4 |
| 02 | `join.html` | `INNER JOIN` | Join-Animation (Nested Loop), Fremdschlüssel/ON, Join-Kette, Join-Labor | 4 |
| 03 | `outerjoin.html` | `LEFT/RIGHT/FULL JOIN` | Animation mit Umschalter INNER/LEFT/RIGHT/FULL (Auffüllen mit NULL), Ergebnis-Streifen, Muster `LEFT JOIN … IS NULL`, COALESCE, Fangfrage, ON-vs-WHERE-Falle, Outer-Join-Labor | 4 |

Jedes Kapitel hat denselben Aufbau: **Teil 1 – Verstehen** (Erklärung, Animation, Labor, Merksätze) und
**Teil 2 – Üben** (4 Übungen, leicht → schwer).

## Technik

- Plain HTML, CSS und JavaScript – **kein** Framework, kein Node, keine ES-Module
  (klassische `<script>`-Tags, damit die Seiten auch per `file://` laufen).
- Eine Klasse pro Datei; Code, Bezeichner und Kommentare auf Englisch, Texte für Schüler*innen auf Deutsch.
- Schriften (Titillium Web, JetBrains Mono) liegen lokal in `fonts/` – bewusst **nicht** über Google Fonts,
  damit keine IP-Adressen der Schüler*innen an Dritte gehen (DSGVO). Quelle: Fontsource 5.1.0, nur Zeichensatz
  *latin*; Lizenz SIL OFL 1.1 (`fonts/OFL-*.txt`, muss beim Weitergeben dabeibleiben).
- Keine CDNs, kein Tracking. Neue Abhängigkeiten ebenfalls lokal ablegen.

## Ordnerstruktur

```
index.html            Startseite mit den Kapiteln
filter.html           Kapitel 01
join.html             Kapitel 02
outerjoin.html        Kapitel 03
impressum.html        Offenlegung (§ 25 MedienG), Datenschutz, Hinweis zu den Daten
css/styles.css        gemeinsames Stylesheet (@font-face, Design-Tokens in :root)
fonts/                Schriftdateien (woff2) + Lizenzen
img/                  Datenbankdiagramm
sql/formel1db.sql     Erstellskript der kompletten Formel1DB
js/common/            von allen Kapiteln genutzt
  data.js             Auszug der Formel1DB als JS-Objekte (F1Data, F1ForeignKeys)
  tableView.js        Tabelle rendern und Zeilen markieren
  siteMenu.js         Kapitelnavigation: Burger-Menü (Popover), sobald die Links nicht nebeneinander passen
  scrollRegions.js    macht scrollbare Code-/Tabellenbereiche per Tastatur erreichbar
  stepPlayer.js       Basisklasse für Animationen (Play/Pause/Schritt, Sperre)
  rowFlight.js        "fliegende" Zeilen ins Ergebnis
js/exercises/         Übungstypen (Basisklasse Exercise + Unterklassen)
js/filter/            Kapitel 01 (Animation, Labore, Übungskatalog, filterPage.js)
js/join/              Kapitel 02 (Animation, Labor, Übungskatalog, joinPage.js);
                      JoinEngine/JoinAnimation/JoinLab können auch OUTER JOINs (Option joinTypes)
js/outerjoin/         Kapitel 03 (Szenarien, Übungskatalog, outerJoinPage.js)
```

### Übungstypen (`js/exercises/`)

| Klasse | Art | verwendet in |
|---|---|---|
| `ClozeExercise` | Lückentext mit Auswahlfeld | 01, 03 |
| `PredictionQuiz` | Ergebnis vorhersagen (Zeilenanzahl oder Wert) | 01, 02, 03 |
| `ResultPickExercise` | Ergebniszeilen anklicken | 01, 03 |
| `DragMatchExercise` | Karten per Drag & Drop zuordnen | 02, 03 |
| `OnConditionExercise` | ON-Bedingung per Auswahl ergänzen | 02 |
| `JoinPathExercise` | Join-Pfad durch Anklicken der Tabellen | 02 |

Alle erben von `Exercise` (Template Method: `renderBody`, `evaluate`, `applySolution`). Die Inhalte stehen
getrennt vom Code im Übungskatalog des Kapitels (`filterExercises.js`, `joinExercises.js`).

## Daten

`js/common/data.js` enthält einen **Auszug** der Formel1DB: alle Länder, Teams, Fahrer, Strecken, Rennen und
Status; `Ergebnis` und `Boxenstopp` nur für den Monaco GP 2024 (`R_ID = 9`), `Vertrag` nur 2024.
Die vollständige Datenbank liegt als Erstellskript in `sql/formel1db.sql`. Es legt `Formel1DB` auf SQL Server neu an –
eine bestehende Datenbank gleichen Namens wird dabei **gelöscht**:

```
sqlcmd -S localhost -U sa -P <passwort> -C -i sql/formel1db.sql
```

Antworten in Übungen, die sich auf die ganze DB beziehen, wurden gegen diese Datenbank geprüft.
Ändert sich das Skript, auch `js/common/data.js` nachziehen.

## Neues Kapitel hinzufügen

1. `kapitel.html` nach dem Muster von `join.html` anlegen (Hero, Breadcrumb, Teil 1, Teil 2, Footer).
2. Ordner `js/<kapitel>/` mit Animation/Labor, Übungskatalog und `<kapitel>Page.js` als Einstiegspunkt.
3. Wiederverwenden: `TableView`, `StepPlayer`, `RowFlight`, Übungstypen aus `js/exercises/`.
4. Fehlende Spalten/Tabellen in `js/common/data.js` ergänzen.
5. Kachel in `index.html` ergänzen und auf allen Seiten den Link im Menü (`chapter-menu`) und im Footer eintragen.
6. **Diese README erweitern:** Zeile in der Kapiteltabelle, ggf. neue Übungstypen und Daten.

## Änderungsprotokoll

- **Kapitel 01 – Filtern:** Seite `filter.html`, `SqlCondition` mit dreiwertiger Logik (TRUE/FALSE/UNKNOWN).
- **Kapitel 02 – INNER JOIN:** Seite `join.html`, Join-Animation und Join-Labor.
- **Kapitel 03 – OUTER JOIN:** Seite `outerjoin.html`. `JoinEngine.join(…, type)` mit INNER/LEFT/RIGHT/FULL,
  `JoinAnimation` und `JoinLab` mit Option `joinTypes` (ohne Option unverändert wie in Kapitel 02),
  `RowFlight` akzeptiert `null` für die aufgefüllte Seite.
- **Mobile Ansicht & Barrierefreiheit:** Burger-Menü ohne fixen Breakpoint, Kontraste, Namen für alle Auswahlfelder,
  Tastaturbedienung für Drag & Drop und Scrollbereiche, 44-px-Touch-Ziele, „Bewegung reduzieren“, Favicon und Meta-Angaben.
