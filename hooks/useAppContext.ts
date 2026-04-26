import { createContext, useContext } from 'react';
import { WorkoutLog, WorkoutDay, AppSettings, PersonalRecord } from '@/constants/workoutPlan';

interface AppContextValue {
  logs: WorkoutLog[];
  days: WorkoutDay[];
  settings: AppSettings;
  records: PersonalRecord[];
  loading: boolean;
  addLog: (log: WorkoutLog) => Promise<void>;
  updateDays: (days: WorkoutDay[]) => Promise<void>;
  updateSettings: (settings: AppSettings) => Promise<void>;
  updateRecords: (records: PersonalRecord[]) => Promise<void>;
  resetData: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue>({
  logs: [],
  days: [],
  settings: { darkMode: true, startDay: 1, weightUnit: 'kg' },
  records: [],
  loading: true,
  addLog: async () => {},
  updateDays: async () => {},
  updateSettings: async () => {},
  updateRecords: async () => {},
  resetData: async () => {},
});

export function useApp() {
  return useContext(AppContext);
}
