const account = 'elimelech.tzahi@gmail.com';
const tuesday = Date.parse('2026-12-08T00:00:00+02:00');
const day = 24 * 60 * 60 * 1000;

export function correctDec9WorkoutDate(data, email) {
  if (String(email || '').toLowerCase() !== account) return data;
  const sessions = data?.workouts?.sessions;
  if (!Array.isArray(sessions)) return data;
  const deleted = new Set((data.deletedSessionIds || []).map(String));
  const matches = sessions.filter(session =>
    session.routine === 'B' &&
    session.id >= tuesday && session.id < tuesday + day &&
    session.endTime >= tuesday + day && session.endTime < tuesday + 2 * day &&
    Math.round((session.endTime - session.id) / 60000) === 1322 &&
    session.exercises.reduce((count, exercise) =>
      count + exercise.sets.filter(set => set.done).length, 0) === 30 &&
    !deleted.has(String(session.id))
  );
  if (matches.length !== 1) return data;
  const original = matches[0];
  const id = Number(original.id) + day;
  if (deleted.has(String(id)) || sessions.some(session => Number(session.id) === id)) return data;
  deleted.add(String(original.id));
  const corrected = {
    ...original,
    id,
    startTime: Number(original.startTime || original.id) + day,
    endTime: Number(original.endTime) + day,
    updatedAt: Date.now()
  };
  return {
    ...data,
    deletedSessionIds: [...deleted],
    workouts: {
      ...data.workouts,
      sessions: sessions.map(session => session === original ? corrected : session)
        .sort((a, b) => Number(a.id) - Number(b.id))
    }
  };
}
