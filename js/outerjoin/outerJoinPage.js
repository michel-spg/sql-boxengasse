/**
 * Entry point of outerjoin.html: mounts the animation, the outer join lab and all exercises.
 */
document.addEventListener('DOMContentLoaded', () => {
  const joinTypes = JoinEngine.TYPES;
  new JoinAnimation(document.getElementById('outer-animation'), OuterJoinScenarios, { joinTypes, joinType: 'LEFT' });
  new JoinLab(document.getElementById('outer-lab'), F1Data, {
    joinTypes,
    defaults: { left: 'Land', right: 'Fahrer', leftCol: 'La_ID', rightCol: 'F_La_ID', type: 'LEFT' },
  });
  Exercise.mountAll(document.getElementById('exercises'), OuterJoinExercises);
});
