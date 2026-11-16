/**
 * Entry point of filter.html: mounts animation, labs, DISTINCT demo and exercises.
 */
document.addEventListener('DOMContentLoaded', () => {
  new FilterAnimation(document.getElementById('filter-animation'), FilterScenarios);
  new FilterLab(document.getElementById('filter-lab'), F1Data);
  new FunctionLab(document.getElementById('function-lab'), FunctionExamples);
  new DistinctDemo(document.getElementById('distinct-demo'), F1Data.Team, 'T_Motor', 'Team');
  Exercise.mountAll(document.getElementById('exercises'), FilterExercises);
});
