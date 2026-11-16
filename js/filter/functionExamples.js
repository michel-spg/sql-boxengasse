/**
 * Examples for the FunctionLab: calculated columns, string/date functions,
 * nesting and two classic traps (NULL in calculations, integer division).
 */
const FunctionExamples = (() => {
  const safe = FunctionLab.nullSafe;
  const upper = safe((s) => s.toUpperCase());
  const left = safe((s, n) => s.slice(0, n));
  const year = safe((d) => Number(d.slice(0, 4)));
  const len = safe((s) => s.length);
  const minus = safe((a, b) => a - b);

  return [
    {
      name: 'UPPER', table: 'Fahrer', baseColumns: ['F_Zuname'],
      sql: 'SELECT F_Zuname, <mark>UPPER(F_Zuname)</mark> AS Gross\nFROM Fahrer;',
      steps: [{ header: 'Gross', compute: (r) => upper(r.F_Zuname) }],
      lesson: 'Aufbau jeder Funktion: <code>Funktionsname(Argument)</code>. Mit <code>AS</code> bekommt die neue Spalte einen Namen (Alias).',
    },
    {
      name: 'LEFT', table: 'Fahrer', baseColumns: ['F_Zuname'],
      sql: 'SELECT F_Zuname, <mark>LEFT(F_Zuname, 3)</mark> AS Anfang\nFROM Fahrer;',
      steps: [{ header: 'Anfang', compute: (r) => left(r.F_Zuname, 3) }],
      lesson: '<code>LEFT</code> hat <b>zwei</b> Argumente: den Text und die Anzahl der Zeichen von links.',
    },
    {
      name: 'Verschachtelt', table: 'Fahrer', baseColumns: ['F_Zuname', 'F_Kuerzel'],
      sql: 'SELECT F_Zuname, F_Kuerzel,\n       <mark>UPPER(LEFT(F_Zuname, 3))</mark> AS Kuerzel_neu\nFROM Fahrer;',
      steps: [
        { header: 'LEFT(F_Zuname, 3)', compute: (r) => left(r.F_Zuname, 3) },
        { header: 'UPPER(①) AS Kuerzel_neu', compute: (r, prev) => upper(prev) },
      ],
      lesson: 'Die <b>innere</b> Funktion wird zuerst ausgeführt (①), ihr Ergebnis ist das Argument der äußeren (②). '
        + 'Fällt dir bei Hülkenberg und Pérez etwas auf? Das echte Kürzel hat keine Akzente.',
    },
    {
      name: 'YEAR', table: 'Fahrer', baseColumns: ['F_Zuname', 'F_Gebdatum'],
      sql: 'SELECT F_Zuname, F_Gebdatum, <mark>YEAR(F_Gebdatum)</mark> AS Geburtsjahr\nFROM Fahrer\nWHERE YEAR(F_Gebdatum) > 1996;  -- auch im WHERE erlaubt',
      steps: [{ header: 'Geburtsjahr', compute: (r) => year(r.F_Gebdatum) }],
      lesson: '<code>YEAR</code>, <code>MONTH</code> und <code>DAY</code> holen Teile aus einem Datum. Funktionen kann man auch im <code>WHERE</code> verwenden.',
    },
    {
      name: 'Verketten +', table: 'Fahrer', baseColumns: ['F_Vorname', 'F_Zuname'],
      sql: "SELECT <mark>F_Zuname + ', ' + F_Vorname</mark> AS Name\nFROM Fahrer;",
      steps: [{ header: 'Name', compute: (r) => `${r.F_Zuname}, ${r.F_Vorname}` }],
      lesson: 'Mit <code>+</code> werden Texte aneinandergehängt. Leerzeichen und Beistriche musst du selbst als Text <code>\', \'</code> einfügen. '
        + 'Alternative: <code>CONCAT(F_Zuname, \', \', F_Vorname)</code>.',
    },
    {
      name: 'LEN', table: 'Fahrer', baseColumns: ['F_Zuname'],
      sql: 'SELECT F_Zuname, <mark>LEN(F_Zuname)</mark> AS Laenge\nFROM Fahrer\nORDER BY Laenge DESC;',
      steps: [{ header: 'Laenge', compute: (r) => len(r.F_Zuname) }],
      lesson: '<code>LEN</code> zählt die Zeichen. Im <code>ORDER BY</code> darf man den Alias der berechneten Spalte verwenden.',
    },
    {
      name: 'Rechnen mit NULL', table: 'Ergebnis', baseColumns: ['E_ID', 'E_Startplatz', 'E_Platz'],
      sql: 'SELECT E_ID, E_Startplatz, E_Platz,\n       <mark>E_Startplatz - E_Platz</mark> AS Plaetze_gutgemacht\nFROM Ergebnis;',
      steps: [{ header: 'Plaetze_gutgemacht', compute: (r) => minus(r.E_Startplatz, r.E_Platz) }],
      lesson: 'Rechnet man mit NULL, ist das Ergebnis <b>wieder NULL</b> (scrolle zu den Ausfällen ganz unten). '
        + 'Negative Werte bedeuten: Plätze verloren.',
    },
    {
      name: 'Division-Falle', table: 'Boxenstopp', baseColumns: ['B_ID', 'B_Dauer_ms'],
      sql: 'SELECT B_ID, B_Dauer_ms,\n       <mark>B_Dauer_ms / 1000</mark>   AS Sek_falsch,\n       <mark>B_Dauer_ms / 1000.0</mark> AS Sek_richtig\nFROM Boxenstopp;',
      steps: [
        { header: 'Sek_falsch', compute: (r) => Math.trunc(r.B_Dauer_ms / 1000) },
        { header: 'Sek_richtig', compute: (r) => (r.B_Dauer_ms / 1000).toFixed(6) },
      ],
      lesson: 'Ganzzahl / Ganzzahl ergibt in SQL Server wieder eine <b>Ganzzahl</b> – die Nachkommastellen werden abgeschnitten! '
        + 'Mit <code>1000.0</code> wird eine Kommazahl daraus.',
    },
  ];
})();
