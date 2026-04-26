import { useState, useEffect, useCallback } from 'react';
import {
  getWorkoutLogs,
  saveWorkoutLog,
  getWorkoutDays,
  saveWorkoutDays,
  getSettings,
  saveSettings,
  getPersonalRecords,
  savePersonalRecords,
  resetAllData,
} from '@/utils/storage';
import { WorkoutLog, WorkoutDay, AppSettings, PersonalRecord, DEFAULT_SETTINGS, DEFAULT_WORKOUT_DAYS } from '@/constants/workoutPlan';

export function useAppData() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [days, setDays] = useState<WorkoutDay[]>(DEFAULT_WORKOUT_DAYS);
  const [settings, setSettingsState] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [l, d, s, r] = await Promise.all([
        getWorkoutLogs(),
        getWorkoutDays(),
        getSettings(),
        getPersonalRecords(),
      ]);
      setLogs(l);
      setDays(d);
      setSettingsState(s);
      setRecords(r);
      setLoading(false);
    })();
  }, []);

  const addLog = useCallback(async (log: WorkoutLog) => {
    await saveWorkoutLog(log);
    setLogs(prev => {
      const idx = prev.findIndex(l => l.id === log.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = log;
        return next;
      }
      return [...prev, log];
    });
  }, []);

  const updateDays = useCallback(async (newDays: WorkoutDay[]) => {
    await saveWorkoutDays(newDays);
    setDays(newDays);
  }, []);

  const updateSettings = useCallback(async (newSettings: AppSettings) => {
    await saveSettings(newSettings);
    setSettingsState(newSettings);
  }, []);

  const updateRecords = useCallback(async (newRecords: PersonalRecord[]) => {
    await savePersonalRecords(newRecords);
    setRecords(newRecords);
  }, []);

  const resetData = useCallback(async () => {
    await resetAllData();
    setLogs([]);
    setDays(DEFAULT_WORKOUT_DAYS);
    setSettingsState(DEFAULT_SETTINGS);
    setRecords([]);
  }, []);

  return {
    logs,
    days,
    settings,
    records,
    loading,
    addLog,
    updateDays,
    updateSettings,
    updateRecords,
    resetData,
  };
}
