/**
 * Content of all exercises on the OUTER JOIN page: which exercise class is used and its configuration.
 * Order = order on the page (easy -> harder).
 */
const OuterJoinExercises = [
  {
    type: PredictionQuiz,
    config: {
      title: 'Ü1 · Wie viele Zeilen?',
      level: 'leicht',
      task: 'Sag voraus, wie viele Zeilen die Abfrage liefert – ohne sie auszuführen!',
      hint: 'Tipp: Treffer zählen – und dann die Zeilen ohne Partner dazu, die der OUTER JOIN behält.',
      questions: [
        {
          sql: 'SELECT *\nFROM Land l\nINNER JOIN Fahrer f ON l.La_ID = f.F_La_ID;',
          facts: 'Es gibt 22 Länder und 20 Fahrer. Jeder Fahrer hat genau ein Land. 7 Länder haben keinen Fahrer.',
          answer: 20,
          tip: 'Ein INNER JOIN liefert nur Treffer. Wie viele Partner hat jeder Fahrer?',
          why: 'Jeder der 20 Fahrer findet genau ein Land → 20 Treffer. Die 7 Länder ohne Fahrer fallen weg.',
        },
        {
          sql: 'SELECT *\nFROM Land l\n<mark>LEFT JOIN</mark> Fahrer f ON l.La_ID = f.F_La_ID;',
          facts: 'Gleiche Daten wie oben.',
          answer: 27,
          tip: 'Treffer wie beim INNER JOIN – und was passiert jetzt mit den Ländern ohne Fahrer?',
          why: '20 Treffer + 7 Länder ohne Fahrer, die mit NULL aufgefüllt werden = 27 Zeilen.',
        },
        {
          sql: 'SELECT l.La_Name\nFROM Land l\nLEFT JOIN Fahrer f ON l.La_ID = f.F_La_ID\n<mark>WHERE f.F_La_ID IS NULL</mark>;',
          facts: 'Gleiche Daten wie oben.',
          answer: 7,
          tip: 'In welchen Zeilen des LEFT JOINs ist <code>F_La_ID</code> NULL?',
          why: 'Nur die aufgefüllten Zeilen haben <code>F_La_ID = NULL</code> → genau die 7 Länder ohne Fahrer.',
        },
        {
          sql: 'SELECT *\nFROM Fahrer f\n<mark>LEFT JOIN</mark> Land l ON f.F_La_ID = l.La_ID;',
          facts: 'Gleiche Daten wie oben.',
          answer: 20,
          tip: 'Achte darauf, welche Tabelle jetzt links steht. Gibt es Fahrer ohne Land?',
          why: 'Jetzt steht Fahrer links. Jeder Fahrer hat ein Land, es gibt also nichts aufzufüllen → 20 Zeilen, wie beim INNER JOIN. '
            + 'Ob LEFT etwas bringt, hängt davon ab, <b>welche</b> Tabelle links steht!',
        },
        {
          sql: 'SELECT *\nFROM Fahrer f\n<mark>RIGHT JOIN</mark> Land l ON f.F_La_ID = l.La_ID;',
          facts: 'Gleiche Daten wie oben.',
          answer: 27,
          tip: 'RIGHT JOIN behält alle Zeilen der Tabelle <b>rechts</b> vom JOIN. Welche ist das hier?',
          why: 'RIGHT JOIN behält alle Zeilen der <b>rechten</b> Tabelle (Land) → wie <code>Land LEFT JOIN Fahrer</code> = 27 Zeilen.',
        },
      ],
    },
  },
  {
    type: ResultPickExercise,
    config: {
      title: 'Ü2 · Was kommt raus?',
      level: 'leicht',
      task: 'Hier siehst du einen kleinen Auszug aus Land und Fahrer. Welche Zeilen liefert der LEFT JOIN?',
      hint: 'Geh jedes Land durch: Welche Fahrer passen dazu? Und was passiert mit einem Land, zu dem kein Fahrer passt?',
      sql: 'SELECT l.La_Name, f.F_Zuname\nFROM Land l\n<mark>LEFT JOIN</mark> Fahrer f ON l.La_ID = f.F_La_ID;',
      tables: [
        { title: 'Land (Auszug)', columns: ['La_ID', 'La_Name'], keyColumns: ['La_ID'],
          rows: F1Data.Land.filter((l) => [4, 5, 12, 17, 18].includes(l.La_ID)) },
        { title: 'Fahrer (Auszug)', columns: ['F_ID', 'F_Zuname', 'F_La_ID'], keyColumns: ['F_La_ID'],
          rows: F1Data.Fahrer.filter((f) => [5, 6, 9, 17].includes(f.F_ID)) },
      ],
      candidates: [
        { text: 'Monaco | Leclerc', correct: true, why: 'Treffer: La_ID 4 = F_La_ID 4.' },
        { text: 'Spanien | Sainz', correct: true, why: 'Treffer: Spanien hat zwei Fahrer …' },
        { text: 'Spanien | Alonso', correct: true, why: '… deshalb kommt Spanien zweimal vor.' },
        { text: 'Spanien | NULL', correct: false, why: 'Spanien hat Partner – eine NULL-Zeile gibt es nur für Zeilen <b>ohne</b> Partner.' },
        { text: 'Finnland | Bottas', correct: true, why: 'Treffer: La_ID 12 = F_La_ID 12.' },
        { text: 'Österreich | NULL', correct: true, why: 'Österreich hat keinen Fahrer, bleibt beim LEFT JOIN aber erhalten → Fahrer-Spalten NULL.' },
        { text: 'Schweiz | NULL', correct: true, why: 'Auch die Schweiz hat keinen Fahrer → NULL.' },
        { text: 'NULL | Bottas', correct: false, why: 'Bottas hat ein Land (Finnland). NULL links gäbe es nur bei RIGHT/FULL JOIN für Fahrer ohne Land.' },
      ],
    },
  },
  {
    type: ClozeExercise,
    config: {
      title: 'Ü3 · Ergebnisse ohne Boxenstopp',
      level: 'mittel',
      task: 'Welche Fahrer sind in Monaco 2024 ohne Boxenstopp ins Ziel gekommen? Baue die Abfrage Zeile für Zeile.',
      hint: 'Welche Tabelle soll vollständig bleiben? Und welche Spalte ist bei den Zeilen ohne Partner NULL?',
      items: [
        { task: 'Alle Ergebnisse sollen erhalten bleiben – auch die ohne Boxenstopp.',
          before: 'FROM Ergebnis e', after: 'Boxenstopp b',
          options: ['LEFT JOIN', 'INNER JOIN', 'RIGHT JOIN', 'JOIN'], answer: 'LEFT JOIN',
          tip: 'Welche Tabelle steht links, und welche soll vollständig bleiben?',
          why: 'Ergebnis steht links und soll komplett bleiben → LEFT JOIN. <code>JOIN</code> allein bedeutet INNER JOIN.' },
        { task: 'Die Verbindung über den Fremdschlüssel:',
          before: 'ON', after: '',
          options: ['e.E_ID = b.B_E_ID', 'e.E_ID = b.B_ID', 'e.E_F_ID = b.B_E_ID', 'e.E_ID IS NULL'], answer: 'e.E_ID = b.B_E_ID',
          tip: 'Fremdschlüssel = Primärschlüssel. Welche Spalte in Boxenstopp zeigt auf Ergebnis?',
          why: 'Der Fremdschlüssel <code>B_E_ID</code> zeigt auf den Primärschlüssel <code>E_ID</code> – wie beim INNER JOIN.' },
        { task: 'Nur Monaco 2024 und nur Ergebnisse <b>ohne</b> Partner:',
          before: 'WHERE e.E_R_ID = 9 AND', after: '',
          options: ['b.B_E_ID IS NULL', 'b.B_E_ID = NULL', 'e.E_ID IS NULL', 'b.B_E_ID IS NOT NULL'], answer: 'b.B_E_ID IS NULL',
          tip: 'Welche Tabelle wird bei den Zeilen ohne Partner mit NULL aufgefüllt? Und wie prüft man auf NULL?',
          why: 'Bei den aufgefüllten Zeilen sind die Spalten der <b>rechten</b> Tabelle NULL. <code>= NULL</code> ist nie wahr, '
            + '<code>e.E_ID</code> ist nie NULL, und <code>IS NOT NULL</code> liefert die Fahrer <b>mit</b> Stopp.' },
        { task: 'Dieselbe Abfrage mit RIGHT JOIN – welche Tabelle muss jetzt hinter FROM stehen?',
          before: 'FROM', after: 'RIGHT JOIN Ergebnis e ON e.E_ID = b.B_E_ID',
          options: ['Boxenstopp b', 'Ergebnis e', 'Fahrer f', 'Rennen r'], answer: 'Boxenstopp b',
          tip: 'Beim RIGHT JOIN bleibt die Tabelle <b>rechts</b> vollständig. Ergebnis steht schon rechts …',
          why: '<code>Boxenstopp b RIGHT JOIN Ergebnis e</code> = <code>Ergebnis e LEFT JOIN Boxenstopp b</code>. '
            + 'Die Tabelle, die vollständig bleiben soll, steht beim RIGHT JOIN <b>rechts</b>.' },
        { task: 'Statt NULL soll beim Reifentyp „kein Stopp“ stehen:',
          before: 'SELECT e.E_Platz,', after: 'AS Reifen',
          options: ["COALESCE(b.B_Reifen, 'kein Stopp')", "COALESCE('kein Stopp')", "b.B_Reifen OR 'kein Stopp'", "b.B_Reifen IS NULL 'kein Stopp'"],
          answer: "COALESCE(b.B_Reifen, 'kein Stopp')",
          tip: 'COALESCE braucht zwei Werte: den, der NULL sein kann, und den Ersatz.',
          why: '<code>COALESCE(a, b)</code> liefert den ersten Wert, der nicht NULL ist: den Reifen, und falls es keinen gibt, „kein Stopp“.' },
      ],
      solutionSql: `SELECT e.E_Platz, e.E_F_ID, COALESCE(b.B_Reifen, 'kein Stopp') AS Reifen
FROM Ergebnis e
LEFT JOIN Boxenstopp b ON e.E_ID = b.B_E_ID
WHERE e.E_R_ID = 9 AND b.B_E_ID IS NULL;
-- 6 Zeilen: Sainz, Russell, Stroll, Alonso, Magnussen, Albon`,
    },
  },
  {
    type: DragMatchExercise,
    config: {
      title: 'Ü4 · Welcher Join passt?',
      level: 'schwer',
      task: 'Ordne jede Fragestellung dem Muster zu, mit dem man sie löst (ziehen oder: Karte anklicken, dann Feld anklicken). '
        + 'Achtung: Nicht jede Frage mit „kein“ braucht einen JOIN!',
      items: [
        { id: 1, label: 'Welche Fahrer kommen aus Großbritannien?', sub: 'mit Name des Landes', key: 'inner' },
        { id: 2, label: 'Siegerliste: jedes Rennen mit dem Namen des Siegers', sub: 'Ergebnis, Rennen, Fahrer', key: 'inner' },
        { id: 3, label: 'Alle Länder Europas mit ihren Fahrern', sub: 'auch Länder ohne Fahrer', key: 'left' },
        { id: 4, label: 'Alle Monaco-Ergebnisse mit dem Reifen des Boxenstopps', sub: 'auch Fahrer ohne Stopp', key: 'left' },
        { id: 5, label: 'Welche Länder haben kein Team?', sub: 'Land, Team', key: 'leftnull' },
        { id: 6, label: 'Auf welchen Strecken gab es nie ein Rennen?', sub: 'Strecke, Rennen', key: 'leftnull' },
        { id: 7, label: 'Welche Fahrer wurden in Monaco nicht klassiert?', sub: 'kein Platz eingetragen', key: 'none' },
        { id: 8, label: 'Welche Teams haben kein Gründungsjahr eingetragen?', sub: 'Spalte T_Gruendung', key: 'none' },
      ],
      zones: [
        { key: 'inner', label: 'INNER JOIN', sub: 'nur Zeilen mit Partner' },
        { key: 'left', label: 'LEFT JOIN', sub: 'alle + Info, sonst NULL' },
        { key: 'leftnull', label: 'LEFT JOIN … IS NULL', sub: 'nur Zeilen ohne Partner' },
        { key: 'none', label: 'kein JOIN nötig', sub: 'WHERE spalte IS NULL' },
      ],
      successMessage: 'Perfekt! Du erkennst schon an der Frage, welches Muster du brauchst.',
      explanation: '<b>INNER JOIN</b>, wenn die Tabelle mit dem Fremdschlüssel im Vordergrund steht (jede Zeile hat einen Partner). '
        + '<b>LEFT JOIN</b>, wenn man <i>alle</i> Zeilen der Primärschlüssel-Tabelle sehen will. '
        + '<b>LEFT JOIN … IS NULL</b> für „Welche … haben kein(e) …?“ über zwei Tabellen. '
        + '<b>Fangfrage:</b> Steht die fehlende Information in <i>derselben</i> Tabelle (E_Platz, T_Gruendung), '
        + 'reicht <code>WHERE spalte IS NULL</code> – ganz ohne JOIN.',
      solutionSql: `-- 5: LEFT JOIN … IS NULL
SELECT l.La_Name
FROM Land l
LEFT JOIN Team t ON l.La_ID = t.T_La_ID
WHERE t.T_La_ID IS NULL;

-- 7: kein JOIN nötig (Fangfrage)
SELECT E_F_ID
FROM Ergebnis
WHERE E_R_ID = 9 AND E_Platz IS NULL;`,
    },
  },
];
