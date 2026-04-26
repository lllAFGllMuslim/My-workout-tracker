import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutLog, WorkoutDay, AppSettings, PersonalRecord, DEFAULT_SETTINGS, DEFAULT_WORKOUT_DAYS, MAIN_LIFTS } from '@/constants/workoutPlan';

export { MAIN_LIFTS };

const KEYS = {
  WORKOUT_LOGS: 'workout_logs',
  WORKOUT_DAYS: 'workout_days',
  SETTINGS: 'app_settings',
  PERSONAL_RECORDS: 'personal_records',
};

export async function getWorkoutLogs(): Promise<WorkoutLog[]> {
  const data = await AsyncStorage.getItem(KEYS.WORKOUT_LOGS);
  return data ? JSON.parse(data) : [];
}

export async function saveWorkoutLog(log: WorkoutLog): Promise<void> {
  const logs = await getWorkoutLogs();
  const idx = logs.findIndex(l => l.id === log.id);
  if (idx >= 0) {
    logs[idx] = log;
  } else {
    logs.push(log);
  }
  await AsyncStorage.setItem(KEYS.WORKOUT_LOGS, JSON.stringify(logs));
}

export async function getWorkoutDays(): Promise<WorkoutDay[]> {
  const data = await AsyncStorage.getItem(KEYS.WORKOUT_DAYS);
  return data ? JSON.parse(data) : DEFAULT_WORKOUT_DAYS;
}

export async function saveWorkoutDays(days: WorkoutDay[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.WORKOUT_DAYS, JSON.stringify(days));
}

export async function getSettings(): Promise<AppSettings> {
  const data = await AsyncStorage.getItem(KEYS.SETTINGS);
  return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function getPersonalRecords(): Promise<PersonalRecord[]> {
  const data = await AsyncStorage.getItem(KEYS.PERSONAL_RECORDS);
  return data ? JSON.parse(data) : [];
}

export async function savePersonalRecords(records: PersonalRecord[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.PERSONAL_RECORDS, JSON.stringify(records));
}

export async function resetAllData(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.WORKOUT_LOGS);
  await AsyncStorage.removeItem(KEYS.WORKOUT_DAYS);
  await AsyncStorage.removeItem(KEYS.SETTINGS);
  await AsyncStorage.removeItem(KEYS.PERSONAL_RECORDS);
}

export async function exportData(): Promise<string> {
  const [logs, days, settings, records] = await Promise.all([
    getWorkoutLogs(),
    getWorkoutDays(),
    getSettings(),
    getPersonalRecords(),
  ]);
  return JSON.stringify({ logs, days, settings, records }, null, 2);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatRestTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `${s}s`;
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  if (h > 0) {
    return `${h}h ${m % 60}m`;
  }
  return `${m}m`;
}

export function getTodayDayNumber(startDay: number): number {
  const today = new Date().getDay();
  const jsDay = today === 0 ? 7 : today;
  const adjustedStart = startDay === 0 ? 7 : startDay;
  let diff = jsDay - adjustedStart + 1;
  if (diff <= 0) diff += 7;
  return diff;
}

export function getExerciseHistory(
  logs: WorkoutLog[],
  exerciseName: string
): { date: string; weight: number; reps: number; sets: number }[] {
  const results: { date: string; weight: number; reps: number; sets: number }[] = [];
  for (const log of logs) {
    for (const ex of log.exercises) {
      if (ex.exerciseName === exerciseName) {
        const completedSets = ex.sets.filter(s => s.completed);
        if (completedSets.length > 0) {
          const maxWeight = Math.max(...completedSets.map(s => s.weight || 0));
          const maxReps = Math.max(...completedSets.map(s => s.actualReps || 0));
          results.push({
            date: log.date,
            weight: maxWeight,
            reps: maxReps,
            sets: completedSets.length,
          });
        }
      }
    }
  }
  return results.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function getProgressiveOverloadSuggestion(
  logs: WorkoutLog[],
  exerciseName: string,
  minReps: number,
  maxReps: number,
  weightUnit: 'kg' | 'lb'
): string | null {
  const history = getExerciseHistory(logs, exerciseName);
  if (history.length === 0) return null;

  const last = history[history.length - 1];
  const increment = weightUnit === 'kg' ? 2.5 : 5;

  if (last.reps >= maxReps) {
    return `Hit top of rep range! Try +${increment}${weightUnit} next time.`;
  }
  if (last.reps < minReps) {
    return `Below min reps. Consider -${increment}${weightUnit} or reduce reps.`;
  }
  return null;
}

export function convertWeight(kg: number, unit: 'kg' | 'lb'): number {
  return unit === 'lb' ? Math.round(kg * 2.205 * 10) / 10 : kg;
}

export function displayWeight(kg: number, unit: 'kg' | 'lb'): string {
  const val = convertWeight(kg, unit);
  return `${val} ${unit}`;
}
