import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIMER_STATUS,
  DEFAULT_REST_DURATION_SECONDS,
  createTimerSession,
  startTimer,
  tickTimer,
  pauseTimer,
  resumeTimer,
  skipCurrentPhase,
  stopTimer,
  restartTimer,
} from '../src/modules/workouts/timerEngine.js';

const mockExercises = [
  { id: 'ex-1', name: 'Exercise 1', defaultDurationSeconds: 30 },
  { id: 'ex-2', name: 'Exercise 2', defaultDurationSeconds: 40 },
];

test('Timer Engine - Creation and Start', () => {
  const session = createTimerSession(mockExercises);
  assert.equal(session.status, TIMER_STATUS.IDLE);
  assert.equal(session.currentIndex, 0);
  assert.equal(session.timeRemainingSeconds, 30);

  const t0 = 1000000;
  const started = startTimer(session, t0);
  assert.equal(started.status, TIMER_STATUS.EXERCISE);
  assert.equal(started.isResting, false);
});

test('Timer Engine - Tick and Countdown', () => {
  const t0 = 1000000;
  let session = startTimer(createTimerSession(mockExercises), t0);

  // Tick 5 seconds later
  session = tickTimer(session, t0 + 5000);
  assert.equal(session.timeRemainingSeconds, 25);
  assert.equal(session.totalElapsedSeconds, 5);
});

test('Timer Engine - Automatic 15-second Rest Interval & Auto-Advancement', () => {
  const t0 = 1000000;
  let session = startTimer(createTimerSession(mockExercises), t0);

  // Tick past exercise 1 duration (30 seconds)
  session = tickTimer(session, t0 + 31000);
  assert.equal(session.status, TIMER_STATUS.REST);
  assert.equal(session.isResting, true);
  assert.equal(session.timeRemainingSeconds, DEFAULT_REST_DURATION_SECONDS);
  assert.deepEqual(session.completedExerciseIds, ['ex-1']);

  // Tick past rest duration (15 seconds)
  const restStart = t0 + 31000;
  session = tickTimer(session, restStart + 16000);
  assert.equal(session.status, TIMER_STATUS.EXERCISE);
  assert.equal(session.isResting, false);
  assert.equal(session.currentIndex, 1);
  assert.equal(session.timeRemainingSeconds, 40);
});

test('Timer Engine - Final Exercise Completion (No rest after last exercise)', () => {
  const singleExerciseList = [{ id: 'ex-last', name: 'Last Exercise', defaultDurationSeconds: 20 }];
  const t0 = 1000000;
  let session = startTimer(createTimerSession(singleExerciseList), t0);

  session = tickTimer(session, t0 + 21000);
  assert.equal(session.status, TIMER_STATUS.COMPLETED);
  assert.equal(session.timeRemainingSeconds, 0);
  assert.deepEqual(session.completedExerciseIds, ['ex-last']);
});

test('Timer Engine - Pause, Resume, Skip, Stop', () => {
  const t0 = 1000000;
  let session = startTimer(createTimerSession(mockExercises), t0);

  session = pauseTimer(session, t0 + 5000);
  assert.equal(session.status, TIMER_STATUS.PAUSED);

  session = resumeTimer(session, t0 + 10000);
  assert.equal(session.status, TIMER_STATUS.EXERCISE);

  session = skipCurrentPhase(session, t0 + 11000);
  assert.equal(session.status, TIMER_STATUS.REST);

  session = stopTimer(session);
  assert.equal(session.status, TIMER_STATUS.STOPPED);
  assert.equal(session.partialRecords.length, 1);
});
