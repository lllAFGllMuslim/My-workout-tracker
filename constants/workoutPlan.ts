export interface Exercise {
  id: string;
  name: string;
  sets: number;
  minReps: number;
  maxReps: number;
  restSeconds: number;
  restSecondsMax?: number;
  order: number;
}

export interface WorkoutDay {
  id: string;
  dayNumber: number;
  name: string;
  isRest: boolean;
  exercises: Exercise[];
}

export interface SetLog {
  id: string;
  setNumber: number;
  targetReps: number;
  actualReps: number | null;
  weight: number | null;
  completed: boolean;
  notes: string;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetLog[];
  notes: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  dayNumber: number;
  dayName: string;
  exercises: ExerciseLog[];
  energyLevel: number | null;
  pumpLevel: number | null;
  strengthLevel: number | null;
  sleepLevel: number | null;
  painNotes: string;
  duration: number;
  completed: boolean;
}

export interface PersonalRecord {
  exerciseName: string;
  bestWeight: number;
  bestWeightDate: string;
  bestReps: number;
  bestRepsDate: string;
}

export interface AppSettings {
  darkMode: boolean;
  startDay: number;
  weightUnit: 'kg' | 'lb';
}

export const DEFAULT_SETTINGS: AppSettings = {
  darkMode: true,
  startDay: 1,
  weightUnit: 'kg',
};

export const WORKOUT_RULES = [
  'Stop 1-2 reps before failure',
  'Control the weight with 2-3 second lowering',
  'Progressive overload weekly',
  'Good form is more important than heavy weight',
];

let _eid = 0;
const eid = () => `ex-${++_eid}`;

export const DEFAULT_WORKOUT_DAYS: WorkoutDay[] = [
  {
    id: 'day-1',
    dayNumber: 1,
    name: 'Push (Chest Priority)',
    isRest: false,
    exercises: [
      { id: eid(), name: 'Barbell Bench Press', sets: 4, minReps: 5, maxReps: 8, restSeconds: 180, order: 1 },
      { id: eid(), name: 'Incline Dumbbell Press', sets: 3, minReps: 8, maxReps: 12, restSeconds: 120, order: 2 },
      { id: eid(), name: 'Cable Chest Fly', sets: 3, minReps: 12, maxReps: 15, restSeconds: 90, order: 3 },
      { id: eid(), name: 'Seated Dumbbell Shoulder Press', sets: 3, minReps: 8, maxReps: 12, restSeconds: 120, order: 4 },
      { id: eid(), name: 'Dumbbell Lateral Raises', sets: 3, minReps: 12, maxReps: 15, restSeconds: 60, order: 5 },
      { id: eid(), name: 'Rope Pushdown', sets: 3, minReps: 10, maxReps: 15, restSeconds: 75, restSecondsMax: 90, order: 6 },
      { id: eid(), name: 'Overhead Cable Extension', sets: 2, minReps: 10, maxReps: 15, restSeconds: 60, order: 7 },
    ],
  },
  {
    id: 'day-2',
    dayNumber: 2,
    name: 'Pull (Back + Biceps)',
    isRest: false,
    exercises: [
      { id: eid(), name: 'Pullups / Lat Pulldown', sets: 4, minReps: 6, maxReps: 10, restSeconds: 150, restSecondsMax: 180, order: 1 },
      { id: eid(), name: 'Seated Cable Row', sets: 3, minReps: 8, maxReps: 12, restSeconds: 120, order: 2 },
      { id: eid(), name: 'Barbell Row', sets: 3, minReps: 6, maxReps: 10, restSeconds: 150, restSecondsMax: 180, order: 3 },
      { id: eid(), name: 'Face Pulls', sets: 3, minReps: 12, maxReps: 20, restSeconds: 60, order: 4 },
      { id: eid(), name: 'Barbell Curl', sets: 3, minReps: 8, maxReps: 12, restSeconds: 90, order: 5 },
      { id: eid(), name: 'Incline DB Curl', sets: 3, minReps: 10, maxReps: 12, restSeconds: 75, restSecondsMax: 90, order: 6 },
    ],
  },
  {
    id: 'day-3',
    dayNumber: 3,
    name: 'Legs (Intense)',
    isRest: false,
    exercises: [
      { id: eid(), name: 'Barbell Squat', sets: 4, minReps: 5, maxReps: 8, restSeconds: 180, order: 1 },
      { id: eid(), name: 'Leg Press', sets: 3, minReps: 10, maxReps: 12, restSeconds: 120, order: 2 },
      { id: eid(), name: 'Leg Extension', sets: 3, minReps: 12, maxReps: 15, restSeconds: 90, order: 3 },
      { id: eid(), name: 'Romanian Deadlift', sets: 3, minReps: 8, maxReps: 12, restSeconds: 150, restSecondsMax: 180, order: 4 },
      { id: eid(), name: 'Lying Hamstring Curl', sets: 3, minReps: 12, maxReps: 15, restSeconds: 90, order: 5 },
      { id: eid(), name: 'Standing Calf Raise', sets: 4, minReps: 12, maxReps: 20, restSeconds: 60, order: 6 },
    ],
  },
  {
    id: 'day-4',
    dayNumber: 4,
    name: 'Rest',
    isRest: true,
    exercises: [],
  },
  {
    id: 'day-5',
    dayNumber: 5,
    name: 'Shoulders + Arms',
    isRest: false,
    exercises: [
      { id: eid(), name: 'Barbell / DB Shoulder Press', sets: 3, minReps: 6, maxReps: 10, restSeconds: 120, order: 1 },
      { id: eid(), name: 'Dumbbell Lateral Raises', sets: 4, minReps: 12, maxReps: 15, restSeconds: 60, order: 2 },
      { id: eid(), name: 'Rear Delt Fly', sets: 3, minReps: 15, maxReps: 20, restSeconds: 60, order: 3 },
      { id: eid(), name: 'EZ Bar Curl', sets: 3, minReps: 8, maxReps: 12, restSeconds: 90, order: 4 },
      { id: eid(), name: 'Hammer Curl', sets: 3, minReps: 10, maxReps: 12, restSeconds: 75, restSecondsMax: 90, order: 5 },
      { id: eid(), name: 'Skull Crushers', sets: 3, minReps: 8, maxReps: 12, restSeconds: 90, order: 6 },
      { id: eid(), name: 'Rope Pushdown', sets: 3, minReps: 12, maxReps: 15, restSeconds: 60, order: 7 },
    ],
  },
  {
    id: 'day-6',
    dayNumber: 6,
    name: 'Chest + Back',
    isRest: false,
    exercises: [
      { id: eid(), name: 'Incline Bench Press', sets: 3, minReps: 8, maxReps: 12, restSeconds: 120, order: 1 },
      { id: eid(), name: 'Machine Chest Press', sets: 3, minReps: 10, maxReps: 12, restSeconds: 90, order: 2 },
      { id: eid(), name: 'Lat Pulldown', sets: 3, minReps: 10, maxReps: 12, restSeconds: 90, order: 3 },
      { id: eid(), name: 'Seated Row', sets: 3, minReps: 10, maxReps: 12, restSeconds: 90, order: 4 },
      { id: eid(), name: 'Cable Lateral Raises', sets: 2, minReps: 15, maxReps: 20, restSeconds: 60, order: 5 },
    ],
  },
  {
    id: 'day-7',
    dayNumber: 7,
    name: 'Rest',
    isRest: true,
    exercises: [],
  },
];

export const MAIN_LIFTS = [
  'Barbell Bench Press',
  'Barbell Squat',
  'Barbell / DB Shoulder Press',
  'Barbell Row',
  'Pullups / Lat Pulldown',
];
