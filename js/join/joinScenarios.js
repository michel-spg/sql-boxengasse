/**
 * Example joins for the animation in part 1. Each scenario describes both input
 * tables, the ON condition and how the rows are labelled in the commentary.
 */
const JoinScenarios = Object.freeze({
  fahrerLand: {
    name: 'Fahrer ⋈ Land',
    sql: `SELECT f.F_Zuname, f.F_La_ID, l.La_ID, l.La_Name
FROM Fahrer f
<mark>INNER JOIN</mark> Land l <mark>ON f.F_La_ID = l.La_ID</mark>;`,
    left: {
      title: 'Fahrer', alias: 'f',
      columns: ['F_ID', 'F_Zuname', 'F_La_ID'],
      rows: F1Data.Fahrer.filter((f) => [1, 3, 4, 5, 6, 7, 9, 20].includes(f.F_ID)),
      label: (r) => r.F_Zuname,
    },
    right: {
      title: 'Land', alias: 'l',
      columns: ['La_ID', 'La_Name'],
      rows: F1Data.Land.filter((l) => [1, 3, 4, 5, 15, 17, 18, 21].includes(l.La_ID)),
      label: (r) => r.La_Name,
    },
    leftColumn: 'F_La_ID',
    rightColumn: 'La_ID',
    resultColumns: [['left', 'F_Zuname'], ['left', 'F_La_ID'], ['right', 'La_ID'], ['right', 'La_Name']],
    lesson: 'Jeder Fahrer hat genau ein Land, deshalb hat jeder Fahrer einen Partner. '
      + 'Großbritannien kommt <b>dreimal</b> im Ergebnis vor (Hamilton, Russell, Norris). '
      + 'Länder <b>ohne</b> Fahrer (Österreich, Schweiz, Belgien) fallen beim INNER JOIN <b>weg</b>.',
  },
  ergebnisBoxenstopp: {
    name: 'Ergebnis ⋈ Boxenstopp',
    sql: `SELECT e.E_ID, e.E_Platz, b.B_E_ID, b.B_Runde, b.B_Reifen
FROM Ergebnis e
<mark>INNER JOIN</mark> Boxenstopp b <mark>ON e.E_ID = b.B_E_ID</mark>;`,
    left: {
      title: 'Ergebnis (Monaco 2024, Platz 1–8)', alias: 'e',
      columns: ['E_ID', 'E_F_ID', 'E_Platz'],
      rows: F1Data.Ergebnis.filter((e) => e.E_ID <= 168),
      label: (r) => `Ergebnis ${r.E_ID} (Platz ${r.E_Platz})`,
    },
    right: {
      title: 'Boxenstopp (Auszug)', alias: 'b',
      columns: ['B_ID', 'B_E_ID', 'B_Runde', 'B_Reifen'],
      rows: F1Data.Boxenstopp.filter((b) => b.B_ID <= 106),
      label: (r) => `Boxenstopp ${r.B_ID}`,
    },
    leftColumn: 'E_ID',
    rightColumn: 'B_E_ID',
    resultColumns: [['left', 'E_ID'], ['left', 'E_Platz'], ['right', 'B_E_ID'], ['right', 'B_Runde'], ['right', 'B_Reifen']],
    lesson: 'Hier fallen auf <b>beiden</b> Seiten Zeilen weg: Die Ergebnisse 164 und 168 haben keinen Boxenstopp '
      + '(in diesem Auszug), die Boxenstopps 105 und 106 gehören zu Ergebnissen, die links nicht vorkommen. '
      + 'INNER JOIN = nur Zeilen, die auf <b>beiden</b> Seiten einen Partner haben.',
  },
});
