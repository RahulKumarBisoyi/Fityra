/**
 * Fityra Guided Workout Timer Engine
 *
 * Requirements:
 * - Timed exercises and repetition-based exercises.
 * - Functioning countdown with automatic 15-second rest between exercises.
 * - Automatic advancement after rest, except after the final exercise.
 * - Pause, resume, skip, stop, and restart controls.
 * - Correct timer behavior after pausing or backgrounding the app using wall-clock timestamps.
 * - Workout completion and partial-workout recording.
 */

export const TIMER_STATUS = {
  IDLE: 'idle',
  EXERCISE: 'exercise',
  REST: 'rest',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  STOPPED: 'stopped',
};

export const DEFAULT_REST_DURATION_SECONDS = 15;

/**
 * Initializes a new workout timer session.
 *
 * @param {Array<object>} exercises - Ordered list of exercises for the routine
 * @returns {object} Initial session state
 */
export function createTimerSession(exercises = []) {
  return {
    status: TIMER_STATUS.IDLE,
    previousStatus: null,
    exercises,
    currentIndex: 0,
    timeRemainingSeconds: exercises[0]?.defaultDurationSeconds || 30,
    isResting: false,
    startedAt: null,
    lastTickAt: null,
    pausedAt: null,
    totalElapsedSeconds: 0,
    completedExerciseIds: [],
    partialRecords: [],
  };
}

/**
 * Starts or transitions a session into the active exercise state.
 */
export function startTimer(session, now = Date.now()) {
  if (!session.exercises || session.exercises.length === 0) {
    return { ...session, status: TIMER_STATUS.STOPPED };
  }

  const currentExercise = session.exercises[session.currentIndex];
  const initialDuration = currentExercise?.defaultDurationSeconds || 30;

  return {
    ...session,
    status: TIMER_STATUS.EXERCISE,
    isResting: false,
    timeRemainingSeconds: initialDuration,
    startedAt: session.startedAt || now,
    lastTickAt: now,
  };
}

/**
 * Accurately ticks timer using wall-clock delta to prevent drift when app is backgrounded.
 *
 * @param {object} session
 * @param {number} now - Current timestamp in ms
 * @returns {object} Updated session state
 */
export function tickTimer(session, now = Date.now()) {
  if (session.status !== TIMER_STATUS.EXERCISE && session.status !== TIMER_STATUS.REST) {
    return session;
  }

  const lastTick = session.lastTickAt || now;
  const deltaSeconds = Math.max(0, Math.floor((now - lastTick) / 1000));

  if (deltaSeconds <= 0) {
    return session;
  }

  const newTimeRemaining = session.timeRemainingSeconds - deltaSeconds;
  const newTotalElapsed = session.totalElapsedSeconds + deltaSeconds;

  // Still counting down current exercise or rest period
  if (newTimeRemaining > 0) {
    return {
      ...session,
      timeRemainingSeconds: newTimeRemaining,
      totalElapsedSeconds: newTotalElapsed,
      lastTickAt: now,
    };
  }

  // Time reached 0: Handle transitions
  if (session.status === TIMER_STATUS.EXERCISE) {
    const currentExercise = session.exercises[session.currentIndex];
    const completedList = [...session.completedExerciseIds, currentExercise.id];
    const isLastExercise = session.currentIndex >= session.exercises.length - 1;

    if (isLastExercise) {
      // Finished all exercises!
      return {
        ...session,
        status: TIMER_STATUS.COMPLETED,
        timeRemainingSeconds: 0,
        totalElapsedSeconds: newTotalElapsed,
        completedExerciseIds: completedList,
        lastTickAt: now,
      };
    }

    // Enter mandatory 15-second rest period
    return {
      ...session,
      status: TIMER_STATUS.REST,
      isResting: true,
      timeRemainingSeconds: DEFAULT_REST_DURATION_SECONDS,
      totalElapsedSeconds: newTotalElapsed,
      completedExerciseIds: completedList,
      lastTickAt: now,
    };
  }

  if (session.status === TIMER_STATUS.REST) {
    // Rest finished: Automatically advance to the next exercise
    const nextIndex = session.currentIndex + 1;
    const nextExercise = session.exercises[nextIndex];
    const nextDuration = nextExercise?.defaultDurationSeconds || 30;

    return {
      ...session,
      status: TIMER_STATUS.EXERCISE,
      isResting: false,
      currentIndex: nextIndex,
      timeRemainingSeconds: nextDuration,
      totalElapsedSeconds: newTotalElapsed,
      lastTickAt: now,
    };
  }

  return session;
}

/**
 * Pauses active session, saving current phase.
 */
export function pauseTimer(session, now = Date.now()) {
  if (session.status !== TIMER_STATUS.EXERCISE && session.status !== TIMER_STATUS.REST) {
    return session;
  }

  return {
    ...session,
    previousStatus: session.status,
    status: TIMER_STATUS.PAUSED,
    pausedAt: now,
  };
}

/**
 * Resumes paused session, restoring timing anchors.
 */
export function resumeTimer(session, now = Date.now()) {
  if (session.status !== TIMER_STATUS.PAUSED) {
    return session;
  }

  return {
    ...session,
    status: session.previousStatus || TIMER_STATUS.EXERCISE,
    previousStatus: null,
    lastTickAt: now,
    pausedAt: null,
  };
}

/**
 * Skips to the next phase (skip exercise -> rest, or skip rest -> next exercise).
 */
export function skipCurrentPhase(session, now = Date.now()) {
  if (session.status === TIMER_STATUS.EXERCISE) {
    const isLast = session.currentIndex >= session.exercises.length - 1;
    if (isLast) {
      return {
        ...session,
        status: TIMER_STATUS.COMPLETED,
        timeRemainingSeconds: 0,
      };
    }
    return {
      ...session,
      status: TIMER_STATUS.REST,
      isResting: true,
      timeRemainingSeconds: DEFAULT_REST_DURATION_SECONDS,
      lastTickAt: now,
    };
  }

  if (session.status === TIMER_STATUS.REST) {
    const nextIndex = session.currentIndex + 1;
    const nextExercise = session.exercises[nextIndex];
    return {
      ...session,
      status: TIMER_STATUS.EXERCISE,
      isResting: false,
      currentIndex: nextIndex,
      timeRemainingSeconds: nextExercise?.defaultDurationSeconds || 30,
      lastTickAt: now,
    };
  }

  return session;
}

/**
 * Stops session and prepares partial workout record.
 */
export function stopTimer(session) {
  return {
    ...session,
    status: TIMER_STATUS.STOPPED,
    partialRecords: [
      ...session.partialRecords,
      {
        stoppedAtIndex: session.currentIndex,
        completedCount: session.completedExerciseIds.length,
        totalSeconds: session.totalElapsedSeconds,
      },
    ],
  };
}

/**
 * Restarts current workout from beginning.
 */
export function restartTimer(session, now = Date.now()) {
  return startTimer(createTimerSession(session.exercises), now);
}
