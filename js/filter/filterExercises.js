/**
 * Content of all exercises on the filter page: which exercise class is used and its configuration.
 * Order = order on the page (easy -> harder).
 */
const FilterExercises = [
  {
    type: ClozeExercise,
    config: {
      title: 'Ü1 · Der richtige Operator',
      level: 'leicht',
      task: 'Wähle für jede Aufgabe das passende Stück SQL aus.',
      hint: 'Denk an NULL, an Texte in Hochkommas und an den Dezimalpunkt.',
      items: [
        { task: 'Ausgefallene Fahrer (kein Platz eingetragen)', before: 'WHERE E_Platz',
          options: ['IS NULL', '= NULL', '= 0', "= ''"], answer: 'IS NULL',
          tip: 'Ein fehlender Wert ist weder 0 noch ein leerer Text. Wie prüft man auf „nichts eingetragen“?',
          why: 'NULL prüft man nur mit IS NULL. <code>= NULL</code> ist immer UNKNOWN, und 0 ist ein echter Wert.' },
        { task: 'Zuname beginnt mit S', before: 'WHERE F_Zuname',
          options: ["LIKE 'S%'", "= 'S%'", "LIKE '%S'", "LIKE 'S_'"], answer: "LIKE 'S%'",
          tip: 'Platzhalter wie % brauchen einen eigenen Operator. Und wo muss das % stehen, wenn der Name mit S <b>beginnt</b>?',
          why: 'Platzhalter funktionieren nur mit LIKE. <code>%S</code> hieße „endet mit S“, <code>S_</code> „S plus genau ein Zeichen“.' },
        { task: 'Teams, gegründet von 2000 bis 2020 (inklusive)', before: 'WHERE T_Gruendung',
          options: ['BETWEEN 2000 AND 2020', 'BETWEEN 2000, 2020', 'IN (2000, 2020)', 'BETWEEN (2000 - 2020)'], answer: 'BETWEEN 2000 AND 2020',
          tip: 'Gesucht ist ein Bereich, nicht zwei einzelne Jahre. Achte auf die genaue Schreibweise.',
          why: 'BETWEEN … AND … schließt beide Grenzen ein. <code>IN (2000, 2020)</code> trifft nur genau diese zwei Jahre.' },
        { task: 'Länder in Asien oder Ozeanien', before: 'WHERE La_Kontinent',
          options: ["IN ('Asien', 'Ozeanien')", "= 'Asien' AND La_Kontinent = 'Ozeanien'", "= 'Asien, Ozeanien'", "IN ('Asien' + 'Ozeanien')"],
          answer: "IN ('Asien', 'Ozeanien')",
          tip: 'Kann ein Land gleichzeitig in zwei Kontinenten liegen? Gesucht ist eine Liste von erlaubten Werten.',
          why: 'Mit AND müsste ein Land gleichzeitig in Asien UND Ozeanien liegen – das ergibt 0 Zeilen.' },
        { task: 'Strecken länger als 5,5 km', before: 'WHERE S_Laenge_km',
          options: ['> 5.5', '> 5,5', "> '5,5'", '>= 5.5'], answer: '> 5.5',
          tip: 'Wie schreibt SQL Dezimalzahlen – und gehören Zahlen in Hochkommas? „Länger als“ heißt nicht „mindestens“.',
          why: 'Dezimalzahlen mit Punkt und ohne Hochkommas. <code>&gt;=</code> wäre „mindestens“, nicht „länger als“.' },
        { task: 'Alle Fahrer außer der Startnummer 1', before: 'WHERE F_Nummer',
          options: ['<> 1', 'NOT 1', '=! 1', 'IS NOT 1'], answer: '<> 1',
          tip: 'SQL hat einen eigenen Ungleich-Operator aus zwei Zeichen. IS NOT gibt es nur zusammen mit NULL.',
          why: '<code>&lt;&gt;</code> ist der Ungleich-Operator. IS NOT gibt es nur in Verbindung mit NULL.' },
      ],
    },
  },
  {
    type: PredictionQuiz,
    config: {
      title: 'Ü2 · Wie viele Zeilen?',
      level: 'mittel',
      task: 'Sag voraus, wie viele Zeilen jede Abfrage liefert.',
      hint: 'Prüfe jede Zeile einzeln – und denk an DISTINCT und NULL.',
      questions: [
        {
          sql: "SELECT T_Name\nFROM Team\nWHERE T_Motor = 'Mercedes';",
          table: { title: 'Team', columns: ['T_Name', 'T_Motor'], keyColumns: ['T_Motor'], rows: F1Data.Team },
          answer: 4,
          tip: 'Geh die Spalte T_Motor Zeile für Zeile durch und zähle.',
          why: 'Mercedes, McLaren, Aston Martin und Williams fahren mit Mercedes-Motor.',
        },
        {
          sql: 'SELECT DISTINCT T_Motor\nFROM Team;',
          facts: 'Gleiche Tabelle Team wie oben.',
          answer: 4,
          tip: 'DISTINCT entfernt doppelte Zeilen. Wie viele <b>verschiedene</b> Motoren gibt es?',
          why: 'Honda RBPT, Mercedes, Ferrari und Renault – jeder Motor nur einmal.',
        },
        {
          sql: 'SELECT *\nFROM Ergebnis\nWHERE E_R_ID = 9 AND E_Platz = NULL;',
          facts: 'Beim Rennen 9 (Monaco 2024) gibt es 20 Ergebnisse, 2 Fahrer sind ausgefallen (E_Platz ist NULL).',
          answer: 0,
          tip: 'Was ergibt ein Vergleich mit <code>= NULL</code> – TRUE, FALSE oder UNKNOWN?',
          why: '<code>= NULL</code> ergibt nie TRUE → 0 Zeilen. Richtig wäre <code>IS NULL</code> (dann 2 Zeilen).',
        },
        {
          sql: 'SELECT S_Name\nFROM Strecke\nWHERE S_Laenge_km BETWEEN 5.4 AND 5.9\n  AND S_Kurven >= 18;',
          table: { title: 'Strecke', columns: ['S_Name', 'S_Laenge_km', 'S_Kurven'], keyColumns: ['S_Laenge_km', 'S_Kurven'], rows: F1Data.Strecke },
          answer: 2,
          tip: 'Prüfe zuerst die Länge (Grenzen inklusive), dann bei den übrigen Strecken die Kurven.',
          why: 'Länge passt bei Bahrain, Suzuka, Silverstone und Monza – aber nur Suzuka und Silverstone haben mindestens 18 Kurven.',
        },
      ],
    },
  },
  {
    type: PredictionQuiz,
    config: {
      title: 'Ü3 · Funktionen im Kopf rechnen',
      level: 'mittel',
      task: 'Was liefert der Datenbankserver? Texte kannst du mit oder ohne Hochkommas eingeben.',
      hint: 'Achtung bei Ganzzahl-Division und NULL!',
      questions: [
        { sql: "SELECT UPPER(LEFT('Hülkenberg', 3));", label: 'Ergebnis', answer: 'HÜL',
          tip: 'Von innen nach außen: Was liefert LEFT(…, 3), und was macht UPPER daraus?',
          why: 'Zuerst LEFT → <code>Hül</code>, dann UPPER → <code>HÜL</code>.' },
        { sql: "SELECT YEAR('2001-04-06');", label: 'Ergebnis', answer: 2001,
          tip: 'Welchen Teil des Datums liefert YEAR?',
          why: 'YEAR liefert das Jahr als Zahl.' },
        { sql: "SELECT 'Norris' + ', ' + 'Lando';", label: 'Ergebnis', answer: 'Norris, Lando',
          tip: 'Bei Texten hängt + die Teile aneinander. Vergiss den Beistrich und das Leerzeichen nicht.',
          why: 'Mit + werden Texte zusammengehängt – inklusive Beistrich und Leerzeichen.' },
        { sql: "SELECT LEN('Verstappen');", label: 'Ergebnis', answer: 10,
          tip: 'LEN zählt die Zeichen. Buchstabiere den Namen langsam.',
          why: 'V-e-r-s-t-a-p-p-e-n = 10 Zeichen.' },
        { sql: 'SELECT 2896 / 1000;', label: 'Ergebnis', answer: 2,
          tip: 'Beide Zahlen sind Ganzzahlen. Was passiert dann mit den Nachkommastellen?',
          why: 'Ganzzahl / Ganzzahl = Ganzzahl, die Nachkommastellen werden abgeschnitten. Mit 1000.0 käme 2.896 heraus.' },
        { sql: 'SELECT 12 - NULL;', label: 'Ergebnis', answer: 'NULL',
          tip: 'NULL heißt „unbekannt“. Was ist 12 minus etwas Unbekanntes?',
          why: 'Jede Rechnung mit NULL ergibt NULL.' },
      ],
    },
  },
  {
    type: ResultPickExercise,
    config: {
      title: 'Ü4 · AND vor OR',
      level: 'schwer',
      task: 'Welche Teams liefert diese Abfrage? Vorsicht: Hier fehlen Klammern!',
      hint: 'Denk daran: AND bindet stärker als OR. Setz im Kopf die Klammern, die SQL setzt, und prüfe dann jedes Team.',
      sql: "SELECT T_Name\nFROM Team\nWHERE T_Motor = 'Ferrari' OR T_Motor = 'Mercedes'\n  AND T_Gruendung > 2000;",
      tables: [{ title: 'Team', columns: ['T_Name', 'T_Gruendung', 'T_Motor'], keyColumns: ['T_Gruendung', 'T_Motor'], rows: F1Data.Team }],
      candidates: F1Data.Team.map((t) => {
        const ferrari = t.T_Motor === 'Ferrari';
        const mercedesNew = t.T_Motor === 'Mercedes' && t.T_Gruendung > 2000;
        return {
          text: t.T_Name,
          correct: ferrari || mercedesNew,
          why: ferrari ? 'Ferrari-Motor → TRUE, das Gründungsjahr ist egal!'
            : mercedesNew ? 'Mercedes-Motor UND nach 2000 gegründet'
              : t.T_Motor === 'Mercedes' ? `Mercedes, aber gegründet ${t.T_Gruendung}` : `${t.T_Motor}-Motor`,
        };
      }),
      explanation: 'AND bindet stärker als OR. SQL liest die Bedingung als '
        + "<code>T_Motor = 'Ferrari' OR (T_Motor = 'Mercedes' AND T_Gruendung &gt; 2000)</code>. "
        + 'Wer „Ferrari oder Mercedes, aber nach 2000“ meint, muss Klammern setzen:',
      solutionSql: `SELECT T_Name
FROM Team
WHERE (T_Motor = 'Ferrari' OR T_Motor = 'Mercedes')
  AND T_Gruendung > 2000;   -- nur Mercedes, Aston Martin, Haas`,
    },
  },
];
