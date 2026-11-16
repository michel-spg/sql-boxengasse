/**
 * Example filters for the WHERE animation. Each scenario names the table, the
 * displayed columns, the condition and what students should learn from it.
 */
const FilterScenarios = Object.freeze({
  compare: {
    name: 'Vergleich >',
    table: 'Fahrer',
    columns: ['F_Vorname', 'F_Zuname', 'F_Nummer'],
    rows: F1Data.Fahrer,
    condition: SqlCondition.compare('F_Nummer', '>', 20),
    lesson: 'Jede Zeile wird <b>einzeln</b> geprüft. Nur wenn die Bedingung <b>TRUE</b> ergibt, landet die Zeile im Ergebnis. '
      + 'Achtung: <code>&gt; 20</code> heißt <i>echt größer</i> – Magnussen mit Nummer 20 ist nicht dabei (dafür bräuchte man <code>&gt;=</code>).',
  },
  like: {
    name: 'LIKE',
    table: 'Fahrer',
    columns: ['F_Vorname', 'F_Zuname'],
    rows: F1Data.Fahrer,
    condition: SqlCondition.like('F_Zuname', '_a%'),
    lesson: '<code>_</code> steht für <b>genau ein</b> beliebiges Zeichen, <code>%</code> für <b>beliebig viele</b> (auch keines). '
      + '<code>\'_a%\'</code> bedeutet also: Der <b>zweite</b> Buchstabe ist ein a.',
  },
  between: {
    name: 'BETWEEN (Datum)',
    table: 'Fahrer',
    columns: ['F_Vorname', 'F_Zuname', 'F_Gebdatum'],
    rows: F1Data.Fahrer,
    condition: SqlCondition.between('F_Gebdatum', '1995-01-01', '2000-12-31'),
    lesson: '<code>BETWEEN a AND b</code> ist dasselbe wie <code>&gt;= a AND &lt;= b</code> – die Grenzen sind <b>inklusive</b>. '
      + 'Datumswerte schreibt man als Text im Format <code>\'JJJJ-MM-TT\'</code>.',
  },
  in: {
    name: 'IN (…)',
    table: 'Team',
    columns: ['T_Name', 'T_Motor'],
    rows: F1Data.Team,
    condition: SqlCondition.in('T_Motor', ['Ferrari', 'Renault']),
    lesson: '<code>IN (\'Ferrari\', \'Renault\')</code> ist eine Kurzform für <code>T_Motor = \'Ferrari\' OR T_Motor = \'Renault\'</code>.',
  },
  and: {
    name: 'AND',
    table: 'Team',
    columns: ['T_Name', 'T_Gruendung', 'T_Motor'],
    rows: F1Data.Team,
    condition: SqlCondition.and(SqlCondition.compare('T_Motor', '=', 'Mercedes'), SqlCondition.compare('T_Gruendung', '>', 2000)),
    lesson: 'Bei <b>AND</b> müssen <b>beide</b> Teilbedingungen TRUE sein. McLaren und Williams haben zwar einen Mercedes-Motor, '
      + 'wurden aber vor 2000 gegründet.',
  },
  orPrecedence: {
    name: 'OR + AND',
    table: 'Team',
    columns: ['T_Name', 'T_Gruendung', 'T_Motor'],
    rows: F1Data.Team,
    condition: SqlCondition.or(
      SqlCondition.compare('T_Motor', '=', 'Ferrari'),
      SqlCondition.and(SqlCondition.compare('T_Motor', '=', 'Mercedes'), SqlCondition.compare('T_Gruendung', '>', 2000)),
    ),
    lesson: '<b>AND bindet stärker als OR</b> (wie · vor + in Mathe). Ohne Klammern liest SQL: '
      + '<code>Ferrari OR (Mercedes AND &gt; 2000)</code>. Deshalb ist Ferrari (gegründet 1950!) dabei. '
      + 'Wenn du etwas anderes meinst: <b>Klammern setzen</b>!',
  },
  equalsNull: {
    name: 'NULL-Falle: = NULL',
    table: 'Ergebnis',
    columns: ['E_ID', 'E_F_ID', 'E_Startplatz', 'E_Platz'],
    rows: F1Data.Ergebnis,
    condition: SqlCondition.compare('E_Platz', '=', null),
    lesson: 'NULL bedeutet „unbekannt“. Ein Vergleich mit etwas Unbekanntem ergibt <b>UNKNOWN</b> – nie TRUE. '
      + 'Darum liefert <code>= NULL</code> <b>immer 0 Zeilen</b>, obwohl es Ausfälle gibt! Probier gleich <b>IS NULL</b>.',
  },
  isNull: {
    name: 'IS NULL',
    table: 'Ergebnis',
    columns: ['E_ID', 'E_F_ID', 'E_Startplatz', 'E_Platz'],
    rows: F1Data.Ergebnis,
    condition: SqlCondition.isNull('E_Platz'),
    lesson: 'Auf NULL prüft man mit <code>IS NULL</code> bzw. <code>IS NOT NULL</code>. Die zwei Fahrer ohne Platz sind '
      + 'ausgefallen (nicht klassiert). NULL ist <b>nicht</b> dasselbe wie 0!',
  },
});
