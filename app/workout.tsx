import React, { useState, useMemo, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/hooks/useAppContext';
import { Exercise, ExerciseLog, SetLog, WorkoutLog } from '@/constants/workoutPlan';
import { generateId, getExerciseHistory, getProgressiveOverloadSuggestion, displayWeight, formatRestTime } from '@/utils/storage';
import { NumberInput } from '@/components/NumberInput';
import { RestTimer } from '@/components/RestTimer';
import { SliderInput } from '@/components/SliderInput';
import { Check, X, ChevronLeft, Flag, Clock, Dumbbell, TrendingUp, CircleAlert as AlertCircle, MessageSquare } from 'lucide-react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';

export default function WorkoutScreen() {
  const { theme } = useTheme();
  const { days, logs, settings, addLog, updateRecords, records } = useApp();
  const router = useRouter();
  const params = useLocalSearchParams();
  const dayNumber = parseInt(params.dayNumber as string) || 1;

  const workoutDay = days.find(d => d.dayNumber === dayNumber);
  const startTime = useRef(Date.now());

  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>(() => {
    if (!workoutDay) return [];
    return workoutDay.exercises.map(ex => ({
      exerciseId: ex.id,
      exerciseName: ex.name,
      notes: '',
      sets: Array.from({ length: ex.sets }, (_, i) => {
        const history = getExerciseHistory(logs, ex.name);
        const lastWeight = history.length > 0 ? history[history.length - 1].weight : null;
        return {
          id: generateId(),
          setNumber: i + 1,
          targetReps: ex.maxReps,
          actualReps: null,
          weight: lastWeight,
          completed: false,
          notes: '',
        };
      }),
    }));
  });

  const [activeTimer, setActiveTimer] = useState<{ exerciseId: string; duration: number } | null>(null);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [energyLevel, setEnergyLevel] = useState<number | null>(null);
  const [pumpLevel, setPumpLevel] = useState<number | null>(null);
  const [strengthLevel, setStrengthLevel] = useState<number | null>(null);
  const [sleepLevel, setSleepLevel] = useState<number | null>(null);
  const [painNotes, setPainNotes] = useState('');
  const [exerciseNotes, setExerciseNotes] = useState<Record<string, string>>({});

  const updateSet = useCallback((exerciseIdx: number, setIdx: number, updates: Partial<SetLog>) => {
    setExerciseLogs(prev => {
      const next = [...prev];
      const exLog = { ...next[exerciseIdx] };
      const sets = [...exLog.sets];
      sets[setIdx] = { ...sets[setIdx], ...updates };
      exLog.sets = sets;
      next[exerciseIdx] = exLog;
      return next;
    });
  }, []);

  const completeSet = useCallback((exerciseIdx: number, setIdx: number, exercise: Exercise) => {
    const set = exerciseLogs[exerciseIdx].sets[setIdx];
    if (set.actualReps === null || set.weight === null) return;

    updateSet(exerciseIdx, setIdx, { completed: true });

    const restTime = exercise.restSecondsMax
      ? Math.round((exercise.restSeconds + exercise.restSecondsMax) / 2)
      : exercise.restSeconds;
    setActiveTimer({ exerciseId: exercise.id, duration: restTime });
  }, [exerciseLogs, updateSet]);

  const totalCompleted = exerciseLogs.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0);
  const totalSets = exerciseLogs.reduce((acc, ex) => acc + ex.sets.length, 0);

  const finishWorkout = useCallback(() => {
    const duration = Math.round((Date.now() - startTime.current) / 1000);
    const log: WorkoutLog = {
      id: generateId(),
      date: new Date().toISOString(),
      dayNumber,
      dayName: workoutDay?.name || '',
      exercises: exerciseLogs.map(el => ({
        ...el,
        notes: exerciseNotes[el.exerciseId] || el.notes,
      })),
      energyLevel,
      pumpLevel,
      strengthLevel,
      sleepLevel,
      painNotes,
      duration,
      completed: true,
    };
    addLog(log);

    const newRecords = [...records];
    exerciseLogs.forEach(el => {
      el.sets.forEach(s => {
        if (!s.completed) return;
        const existing = newRecords.find(r => r.exerciseName === el.exerciseName);
        if (existing) {
          if ((s.weight || 0) > existing.bestWeight) {
            existing.bestWeight = s.weight || 0;
            existing.bestWeightDate = log.date;
          }
          if ((s.actualReps || 0) > existing.bestReps) {
            existing.bestReps = s.actualReps || 0;
            existing.bestRepsDate = log.date;
          }
        } else {
          newRecords.push({
            exerciseName: el.exerciseName,
            bestWeight: s.weight || 0,
            bestWeightDate: log.date,
            bestReps: s.actualReps || 0,
            bestRepsDate: log.date,
          });
        }
      });
    });
    updateRecords(newRecords);

    Alert.alert('Workout Complete!', `Great job! Duration: ${Math.floor(duration / 60)} minutes`, [
      { text: 'Done', onPress: () => router.back() },
    ]);
  }, [exerciseLogs, exerciseNotes, energyLevel, pumpLevel, strengthLevel, sleepLevel, painNotes, dayNumber, workoutDay, addLog, records, updateRecords, router]);

  if (!workoutDay) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.emptyText, { color: theme.textTertiary }]}>Workout not found</Text>
      </View>
    );
  }

  const ratingLabels = ['1', '2', '3', '4', '5'];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { color: theme.text }]}>Day {dayNumber}</Text>
          <Text style={[styles.topBarSub, { color: theme.textSecondary }]}>{workoutDay.name}</Text>
        </View>
        <View style={styles.progressBadge}>
          <Text style={[styles.progressBadgeText, { color: theme.primary }]}>{totalCompleted}/{totalSets}</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollInner} showsVerticalScrollIndicator={false}>
        {workoutDay.exercises.map((exercise, exIdx) => {
          const exLog = exerciseLogs[exIdx];
          const suggestion = getProgressiveOverloadSuggestion(logs, exercise.name, exercise.minReps, exercise.maxReps, settings.weightUnit);
          const lastHistory = getExerciseHistory(logs, exercise.name);
          const lastLog = lastHistory.length > 0 ? lastHistory[lastHistory.length - 1] : null;
          const showTimer = activeTimer?.exerciseId === exercise.id;

          return (
            <View key={exercise.id} style={[styles.exerciseCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseHeaderLeft}>
                  <Dumbbell size={18} color={theme.primary} />
                  <View>
                    <Text style={[styles.exerciseTitle, { color: theme.text }]}>{exercise.name}</Text>
                    <Text style={[styles.exerciseMeta, { color: theme.textTertiary }]}>
                      {exercise.sets} sets x {exercise.minReps}-{exercise.maxReps} reps | Rest: {formatRestTime(exercise.restSeconds)}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => router.push({ pathname: '/exercise-history', params: { name: exercise.name } })}
                  style={[styles.historyBtn, { backgroundColor: theme.surfaceLight }]}
                >
                  <TrendingUp size={16} color={theme.primary} />
                </TouchableOpacity>
              </View>

              {lastLog && (
                <View style={[styles.lastLog, { backgroundColor: theme.surfaceLight }]}>
                  <Text style={[styles.lastLogText, { color: theme.textTertiary }]}>
                    Last: {displayWeight(lastLog.weight, settings.weightUnit)} x {lastLog.reps} reps
                  </Text>
                </View>
              )}

              {suggestion && (
                <View style={[styles.suggestion, { backgroundColor: theme.restTimerBg }]}>
                  <AlertCircle size={14} color={theme.primary} />
                  <Text style={[styles.suggestionText, { color: theme.primary }]}>{suggestion}</Text>
                </View>
              )}

              {showTimer && (
                <RestTimer
                  duration={activeTimer.duration}
                  visible={true}
                  onComplete={() => setActiveTimer(null)}
                />
              )}

              <View style={styles.setsHeader}>
                <Text style={[styles.setsHeaderText, { color: theme.textTertiary, flex: 0.5 }]}>Set</Text>
                <Text style={[styles.setsHeaderText, { color: theme.textTertiary, flex: 1.5 }]}>Weight</Text>
                <Text style={[styles.setsHeaderText, { color: theme.textTertiary, flex: 1.5 }]}>Reps</Text>
                <Text style={[styles.setsHeaderText, { color: theme.textTertiary, flex: 0.8, textAlign: 'center' }]}>Done</Text>
              </View>

              {exLog.sets.map((set, setIdx) => (
                <View key={set.id} style={[styles.setRow, set.completed && { backgroundColor: theme.completedBg + '40' }]}>
                  <Text style={[styles.setNum, { color: theme.textTertiary, flex: 0.5 }]}>{set.setNumber}</Text>
                  <View style={{ flex: 1.5 }}>
                    <NumberInput
                      value={set.weight}
                      onChange={val => updateSet(exIdx, setIdx, { weight: val })}
                      step={settings.weightUnit === 'kg' ? 2.5 : 5}
                      min={0}
                      max={999}
                      unit={settings.weightUnit}
                      size="small"
                    />
                  </View>
                  <View style={{ flex: 1.5 }}>
                    <NumberInput
                      value={set.actualReps}
                      onChange={val => updateSet(exIdx, setIdx, { actualReps: val })}
                      step={1}
                      min={0}
                      max={99}
                      size="small"
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      if (!set.completed) {
                        completeSet(exIdx, setIdx, exercise);
                      } else {
                        updateSet(exIdx, setIdx, { completed: false });
                      }
                    }}
                    style={[
                      styles.checkBtn,
                      {
                        backgroundColor: set.completed ? theme.completed : theme.surfaceLight,
                        borderColor: set.completed ? theme.completed : theme.border,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    {set.completed ? <Check size={16} color="#FFF" strokeWidth={3} /> : null}
                  </TouchableOpacity>
                </View>
              ))}

              <View style={styles.exNotesRow}>
                <MessageSquare size={14} color={theme.textTertiary} />
                <TextInput
                  style={[styles.exNoteInput, { color: theme.text, borderColor: theme.border }]}
                  placeholder="Notes..."
                  placeholderTextColor={theme.textTertiary}
                  value={exerciseNotes[exercise.id] || ''}
                  onChangeText={t => setExerciseNotes(prev => ({ ...prev, [exercise.id]: t }))}
                  multiline
                />
              </View>
            </View>
          );
        })}

        <View style={[styles.finishSection, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.finishTitle, { color: theme.textSecondary }]}>Post-Workout Notes</Text>

          <View style={styles.ratingRow}>
            <Text style={[styles.ratingLabel, { color: theme.text }]}>Energy</Text>
            <SliderInput value={energyLevel} onChange={setEnergyLevel} min={1} max={5} labels={ratingLabels} />
          </View>
          <View style={styles.ratingRow}>
            <Text style={[styles.ratingLabel, { color: theme.text }]}>Pump</Text>
            <SliderInput value={pumpLevel} onChange={setPumpLevel} min={1} max={5} labels={ratingLabels} />
          </View>
          <View style={styles.ratingRow}>
            <Text style={[styles.ratingLabel, { color: theme.text }]}>Strength</Text>
            <SliderInput value={strengthLevel} onChange={setStrengthLevel} min={1} max={5} labels={ratingLabels} />
          </View>
          <View style={styles.ratingRow}>
            <Text style={[styles.ratingLabel, { color: theme.text }]}>Sleep</Text>
            <SliderInput value={sleepLevel} onChange={setSleepLevel} min={1} max={5} labels={ratingLabels} />
          </View>

          <TextInput
            style={[styles.painInput, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
            placeholder="Any pain or discomfort?"
            placeholderTextColor={theme.textTertiary}
            value={painNotes}
            onChangeText={setPainNotes}
            multiline
          />

          <TouchableOpacity
            style={[styles.finishBtn, { backgroundColor: theme.completed }]}
            onPress={finishWorkout}
            activeOpacity={0.8}
          >
            <Flag size={22} color="#FFF" />
            <Text style={styles.finishBtnText}>Finish Workout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  topBarCenter: { flex: 1, alignItems: 'center' },
  topBarTitle: { fontSize: 18, fontWeight: '800' },
  topBarSub: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  progressBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  progressBadgeText: { fontSize: 14, fontWeight: '700' },
  scrollContent: { flex: 1 },
  scrollInner: { padding: 16, paddingBottom: 40 },
  exerciseCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  exerciseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  exerciseHeaderLeft: { flexDirection: 'row', gap: 10, flex: 1 },
  exerciseTitle: { fontSize: 16, fontWeight: '700' },
  exerciseMeta: { fontSize: 12, fontWeight: '500', marginTop: 3 },
  historyBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  lastLog: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginBottom: 8 },
  lastLogText: { fontSize: 13, fontWeight: '600' },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginBottom: 10 },
  suggestionText: { fontSize: 13, fontWeight: '600', flex: 1 },
  setsHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, marginBottom: 4 },
  setsHeaderText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderRadius: 8, marginBottom: 4 },
  setNum: { fontSize: 14, fontWeight: '700' },
  checkBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginLeft: 'auto' },
  exNotesRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  exNoteInput: { flex: 1, fontSize: 13, fontWeight: '500', borderWidth: 1, borderRadius: 8, padding: 8, minHeight: 32 },
  finishSection: { borderRadius: 16, borderWidth: 1, padding: 18, marginTop: 8 },
  finishTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  ratingLabel: { fontSize: 15, fontWeight: '600', width: 70 },
  painInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 14, fontWeight: '500', minHeight: 60, marginBottom: 16, textAlignVertical: 'top' },
  finishBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 14, paddingVertical: 18 },
  finishBtnText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  emptyText: { fontSize: 16, fontWeight: '600', textAlign: 'center', marginTop: 40 },
});
