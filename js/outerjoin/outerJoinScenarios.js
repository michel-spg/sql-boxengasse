/**
 * Example joins for the OUTER JOIN animation in part 1. Same structure as JoinScenarios,
 * but the SQL and the lesson depend on the selected join type.
 */
const OuterJoinScenarios = Object.freeze({
  landFahrer: {
    name: 'Land ⟕ Fahrer',
    sql: (type) => `SELECT l.La_Name, l.La_ID, f.F_La_ID, f.F_Zuname
FROM Land l
<mark>${type} JOIN</mark> Fahrer f <mark>ON l.La_ID = f.F_La_ID</mark>;`,
    left: {
      title: 'Land (Auszug)', alias: 'l',
      columns: ['La_ID', 'La_Name'],
      rows: F1Data.Land.filter((l) => [1, 3, 4, 17, 5, 18].includes(l.La_ID)),
      label: (r) => r.La_Name,
    },
    right: {
      title: 'Fahrer (Auszug)', alias: 'f',
      columns: ['F_ID', 'F_Zuname', 'F_La_ID'],
      rows: F1Data.Fahrer.filter((f) => [1, 3, 5, 6, 7, 9].includes(f.F_ID)),
      label: (r) => r.F_Zuname,
    },
    leftColumn: 'La_ID',
    rightColumn: 'F_La_ID',
    resultColumns: [['left', 'La_Name'], ['left', 'La_ID'], ['right', 'F_La_ID'], ['right', 'F_Zuname']],
    lesson: {
      INNER: '6 Zeilen: nur Länder <b>mit</b> Fahrer. Österreich und die Schweiz haben keinen Partner und '
        + '<b>verschwinden</b>. Die Frage „Welche Länder haben keinen Fahrer?“ kann ein INNER JOIN deshalb nie beantworten.',
      LEFT: '8 Zeilen: <b>jedes</b> Land aus der linken Tabelle kommt vor. Österreich und die Schweiz bleiben, '
        + 'ihre Fahrer-Spalten sind <span class="null">NULL</span>. Genau diese NULL-Zeilen sind die „Länder ohne Fahrer“. '
        + 'Die Tabelle, aus der man <b>alles</b> sehen will, ist die mit dem <b>Primärschlüssel</b> (Land) – sie steht links.',
      RIGHT: 'Wieder 6 Zeilen – wie beim INNER JOIN! Der RIGHT JOIN behält alle <b>Fahrer</b>. Aber jeder Fahrer '
        + '<b>muss</b> ein Land haben (<code>F_La_ID</code> ist NOT NULL und ein Fremdschlüssel). Auf der Fremdschlüssel-Seite '
        + 'gibt es also nie Zeilen ohne Partner.',
      FULL: '8 Zeilen – wie beim LEFT JOIN. FULL behält beide Seiten, aber nur die Länder haben Zeilen ohne Partner. '
        + 'Bei einer sauberen Fremdschlüssel-Beziehung bringt FULL deshalb nichts Neues.',
    },
  },
  ergebnisBoxenstopp: {
    name: 'Ergebnis ⟕ Boxenstopp',
    sql: (type) => `SELECT e.E_ID, e.E_Platz, b.B_E_ID, b.B_Runde, b.B_Reifen
FROM Ergebnis e
<mark>${type} JOIN</mark> Boxenstopp b <mark>ON e.E_ID = b.B_E_ID</mark>;`,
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
    lesson: {
      INNER: '6 Zeilen. Auf <b>beiden</b> Seiten fallen Zeilen weg: Ergebnis 164 und 168 ohne Boxenstopp, '
        + 'Boxenstopp 105 und 106 gehören zu Ergebnissen, die links im Auszug fehlen.',
      LEFT: '8 Zeilen. Alle Ergebnisse bleiben – Sainz (164) und Russell (168) sind ohne Stopp durchgefahren, '
        + 'ihre Boxenstopp-Spalten sind <span class="null">NULL</span>. Mit <code>WHERE b.B_E_ID IS NULL</code> '
        + 'bekäme man genau diese zwei: „Ergebnisse ohne Boxenstopp“.',
      RIGHT: '8 Zeilen. Jetzt bleiben alle Boxenstopps; 105 und 106 haben links keinen Partner, die Ergebnis-Spalten '
        + 'sind NULL. <b>Achtung:</b> Das passiert nur, weil links ein <i>Auszug</i> steht – in der echten Datenbank hat '
        + 'jeder Boxenstopp ein Ergebnis (Fremdschlüssel!).',
      FULL: '10 Zeilen = 6 Treffer + 2 Ergebnisse ohne Stopp + 2 Stopps ohne Ergebnis (im Auszug). '
        + 'FULL JOIN behält beide Seiten. In der Praxis braucht man ihn selten – meistens reicht ein LEFT JOIN.',
    },
  },
});
