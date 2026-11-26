/**
 * Content of all exercises on the join page: which exercise class is used and its configuration.
 * Order = order on the page (easy -> harder).
 */
const JoinExercises = [
  {
    type: DragMatchExercise,
    config: {
      title: 'Ü1 · Jedes Team in sein Land',
      level: 'leicht',
      task: 'Ziehe jedes Team auf das Land, dessen <code>La_ID</code> zur <code>T_La_ID</code> des Teams passt '
        + '(oder: Karte anklicken, dann Land anklicken). Genau das macht <code>ON t.T_La_ID = l.La_ID</code>.',
      items: F1Data.Team.map((t) => ({ id: t.T_ID, label: t.T_Name, sub: `T_La_ID = ${t.T_La_ID}`, key: t.T_La_ID })),
      zones: [3, 16, 8, 18, 10, 17].map((id) => {
        const land = F1Data.Land.find((l) => l.La_ID === id);
        return { key: id, label: land.La_Name, sub: `La_ID = ${id}` };
      }),
      successMessage: 'Perfekt! Schau dir Österreich an: Es bleibt leer – im Ergebnis von Team ⋈ Land kommt Österreich daher gar nicht vor. '
        + 'Großbritannien dagegen 5-mal.',
      explanation: 'Jede Karte in einem Land entspricht einer Ergebniszeile. 10 Teams → 10 Zeilen. '
        + 'Länder ohne Team (hier Österreich) verschwinden beim INNER JOIN.',
      solutionSql: `SELECT t.T_Name, l.La_Name
FROM Team t
INNER JOIN Land l ON t.T_La_ID = l.La_ID;`,
    },
  },
  {
    type: OnConditionExercise,
    config: {
      title: 'Ü2 · Die richtige ON-Bedingung',
      level: 'leicht',
      task: 'Wähle für jede Tabellenkombination die beiden Spalten, die gleich sein müssen. '
        + 'Das Datenbankdiagramm hilft: Die Linie verbindet immer <b>Fremdschlüssel</b> und <b>Primärschlüssel</b>.',
      pairs: [
        { left: 'Rennen', leftAlias: 'r', right: 'Strecke', rightAlias: 's', answer: ['R_S_ID', 'S_ID'] },
        { left: 'Ergebnis', leftAlias: 'e', right: 'Status', rightAlias: 'st', answer: ['E_St_ID', 'St_ID'] },
        { left: 'Vertrag', leftAlias: 'v', right: 'Team', rightAlias: 't', answer: ['V_T_ID', 'T_ID'] },
        { left: 'Boxenstopp', leftAlias: 'b', right: 'Ergebnis', rightAlias: 'e', answer: ['B_E_ID', 'E_ID'] },
        { left: 'Strecke', leftAlias: 's', right: 'Land', rightAlias: 'l', answer: ['S_La_ID', 'La_ID'] },
      ],
      explanation: 'Merkregel für diese Datenbank: Der Fremdschlüssel trägt den Präfix der eigenen Tabelle '
        + '<b>und</b> den Namen des Primärschlüssels, auf den er zeigt: <code>R_S_ID</code> → <code>S_ID</code>.',
    },
  },
  {
    type: PredictionQuiz,
    config: {
      title: 'Ü3 · Wie viele Zeilen?',
      level: 'mittel',
      task: 'Sag voraus, wie viele Zeilen die Abfrage liefert – ohne sie auszuführen!',
      hint: 'Tipp: Zähle, wie viele Partner jede Zeile hat.',
      questions: [
        {
          sql: 'SELECT *\nFROM Team t\nINNER JOIN Land l ON t.T_La_ID = l.La_ID;',
          facts: 'Es gibt 10 Teams und 22 Länder. Jedes Team hat genau ein Land.',
          answer: 10,
          tip: 'Wie viele Partner in Land hat jedes Team?',
          why: 'Jedes Team findet genau einen Partner → 10 Zeilen. Die vielen Länder ohne Team fallen weg.',
        },
        {
          sql: 'SELECT *\nFROM Land l\nINNER JOIN Strecke s ON l.La_ID = s.S_La_ID;',
          facts: 'Es gibt 22 Länder und 7 Strecken. Jede Strecke liegt in einem anderen Land.',
          answer: 7,
          tip: 'Zähle von der Seite aus, auf der jede Zeile genau einen Partner hat.',
          why: 'Nur Länder mit Strecke kommen vor. Die Reihenfolge der Tabellen ist beim INNER JOIN egal → 7 Zeilen.',
        },
        {
          sql: "SELECT *\nFROM Rennen r\nINNER JOIN Strecke s ON r.R_S_ID = s.S_ID\nWHERE s.S_Name = 'Circuit de Monaco';",
          facts: 'Die DB enthält 11 Rennen aus 2023 und 2024. In beiden Saisonen wurde in Monaco gefahren.',
          answer: 2,
          tip: 'Wie oft wurde in Monaco gefahren?',
          why: 'Die Strecke Monaco hat zwei Partner in Rennen (2023 und 2024) → 2 Zeilen. Eine Strecke kann also mehrfach im Ergebnis stehen.',
        },
        {
          sql: 'SELECT *\nFROM Ergebnis e\nINNER JOIN Boxenstopp b ON e.E_ID = b.B_E_ID\nWHERE e.E_R_ID = 9;  -- Monaco 2024',
          facts: 'In Monaco 2024 gibt es 20 Ergebnisse. Es gab 14 Boxenstopps, kein Fahrer stoppte zweimal.',
          answer: 14,
          tip: 'Zu wie vielen Ergebnissen gehört ein Boxenstopp? Und was passiert mit Fahrern ohne Stopp?',
          why: 'Jeder Boxenstopp gehört zu genau einem Ergebnis → 14 Zeilen. Die 6 Fahrer ohne Stopp fallen weg.',
        },
      ],
    },
  },
  {
    type: JoinPathExercise,
    config: {
      title: 'Ü4 · Finde den Join-Pfad',
      level: 'schwer',
      task: 'Klicke die Tabellen in der Reihenfolge an, in der du sie joinen musst. '
        + 'Jede Tabelle muss mit der vorherigen über einen Fremdschlüssel verbunden sein (Datenbankdiagramm!).',
      tasks: [
        {
          question: 'Du hast einen <b>Boxenstopp</b> und willst den <b>Namen des Teams</b> wissen.',
          start: 'Boxenstopp', goal: 'Team',
          solution: ['Boxenstopp', 'Ergebnis', 'Team'],
          sql: `SELECT b.B_Runde, t.T_Name
FROM Boxenstopp b
INNER JOIN Ergebnis e ON b.B_E_ID = e.E_ID
INNER JOIN Team t     ON e.E_T_ID = t.T_ID;`,
        },
        {
          question: 'Zu jedem <b>Ergebnis</b> soll der <b>Ort der Strecke</b> angezeigt werden.',
          start: 'Ergebnis', goal: 'Strecke',
          solution: ['Ergebnis', 'Rennen', 'Strecke'],
          sql: `SELECT e.E_Platz, s.S_Ort
FROM Ergebnis e
INNER JOIN Rennen r  ON e.E_R_ID = r.R_ID
INNER JOIN Strecke s ON r.R_S_ID = s.S_ID;`,
        },
        {
          question: 'Zu jedem <b>Vertrag</b> soll der <b>Kontinent des Teams</b> (nicht des Fahrers!) angezeigt werden.',
          start: 'Vertrag', goal: 'Land',
          solution: ['Vertrag', 'Team', 'Land'],
          sql: `SELECT v.V_Sa_Jahr, t.T_Name, l.La_Kontinent
FROM Vertrag v
INNER JOIN Team t ON v.V_T_ID = t.T_ID
INNER JOIN Land l ON t.T_La_ID = l.La_ID;
-- Vertrag -> Fahrer -> Land wäre auch verbunden,
-- liefert aber das Land des FAHRERS!`,
        },
      ],
    },
  },
];
