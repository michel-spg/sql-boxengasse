/**
 * Entry point of join.html: mounts the animation, the join lab and all exercises.
 */
document.addEventListener('DOMContentLoaded', () => {
  new JoinAnimation(document.getElementById('join-animation'), JoinScenarios);
  new JoinLab(document.getElementById('join-lab'), F1Data);
  Exercise.mountAll(document.getElementById('exercises'), JoinExercises);
});
