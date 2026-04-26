import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/hooks/useAppContext';
import { getExerciseHistory, displayWeight, MAIN_LIFTS } from '@/utils/storage';
import { MiniChart } from '@/components/MiniChart';
import { WorkoutCard } from '@/components/WorkoutCard';
import { Trophy, TrendingUp, Calendar, Dumbbell, ChartBar as BarChart3, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProgressScreen() {
  const { theme } = useTheme();
  const { logs, settings } = useApp();
  const router = useRouter();

  const completedLogs = useMemo(() => logs.filter(l => l.completed), [logs]);
  const totalWorkouts = completedLogs.length;

  const weeklyConsistency = useMemo(() => {
    if (completedLogs.length === 0) return 0;
    const weeks = new Set(
      completedLogs.map(l => {
        const d = new Date(l.date);
        const start = new Date(d);
        start.setDate(d.getDate() - d.getDay());
        return start.toISOString().split('T')[0];
      })
    );
    const firstLog = new Date(completedLogs[0].date);
    const now = new Date();
    const totalWeeks = Math.max(1, Math.ceil((now.getTime() - firstLog.getTime()) / (7 * 24 * 60 * 60 * 1000)));
    return Math.round((weeks.size / totalWeeks) * 100);
  }, [completedLogs]);

  const volumeByMuscle = useMemo(() => {
    const muscleMap: Record<string, string[]> = {
      Chest: ['Bench Press', 'Chest Press', 'Chest Fly', 'Incline'],
      Shoulders: ['Shoulder Press', 'Lateral Raise', 'Rear Delt', 'Face Pull'],
      Back: ['Row', 'Pulldown', 'Pullup'],
      Legs: ['Squat', 'Leg Press', 'Leg Extension', 'Deadlift', 'Hamstring', 'Calf'],
      Arms: ['Curl', 'Pushdown', 'Extension', 'Crusher', 'Hammer'],
    };
    const result: Record<string, number> = {};
    Object.entries(muscleMap).forEach(([group, keywords]) => {
      let vol = 0;
      completedLogs.forEach(log => {
        log.exercises.forEach(ex => {
          const matches = keywords.some(k => ex.exerciseName.toLowerCase().includes(k.toLowerCase()));
          if (matches) {
            ex.sets.forEach(s => {
              if (s.completed) vol += (s.weight || 0) * (s.actualReps || 0);
            });
          }
        });
      });
      result[group] = Math.round(vol);
    });
    return result;
  }, [completedLogs]);

  const bestLifts = useMemo(() => {
    const result: { name: string; weight: number; date: string }[] = [];
    MAIN_LIFTS.forEach((liftName: string) => {
      const history = getExerciseHistory(logs, liftName);
      if (history.length > 0) {
        const best = history.reduce((a, b) => (b.weight > a.weight ? b : a));
        result.push({ name: liftName, weight: best.weight, date: best.date });
      }
    });
    return result;
  }, [logs]);

  const weeklyVolume = useMemo(() => {
    const weekMap: Record<string, number> = {};
    completedLogs.forEach(log => {
      const d = new Date(log.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().split('T')[0];
      let vol = 0;
      log.exercises.forEach(ex => {
        ex.sets.forEach(s => {
          if (s.completed) vol += (s.weight || 0) * (s.actualReps || 0);
        });
      });
      weekMap[key] = (weekMap[key] || 0) + vol;
    });
    const sorted = Object.entries(weekMap).sort((a, b) => a[0].localeCompare(b[0]));
    return {
      labels: sorted.map(([k]) => {
        const d = new Date(k);
        return `${d.getMonth() + 1}/${d.getDate()}`;
      }),
      data: sorted.map(([, v]) => Math.round(v)),
    };
  }, [completedLogs]);

  const maxVolume = Math.max(...Object.values(volumeByMuscle), 1);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={[styles.pageTitle, { color: theme.text }]}>Progress</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Calendar size={18} color={theme.primary} />
          <Text style={[styles.statNum, { color: theme.text }]}>{totalWorkouts}</Text>
          <Text style={[styles.statLbl, { color: theme.textTertiary }]}>Workouts</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <TrendingUp size={18} color={theme.accent} />
          <Text style={[styles.statNum, { color: theme.text }]}>{weeklyConsistency}%</Text>
          <Text style={[styles.statLbl, { color: theme.textTertiary }]}>Consistency</Text>
        </View>
      </View>

      {weeklyVolume.data.length > 1 && (
        <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.cardTitle, { color: theme.textSecondary }]}>Weekly Volume</Text>
          <MiniChart data={weeklyVolume.data} labels={weeklyVolume.labels} height={140} />
        </View>
      )}

      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.cardTitle, { color: theme.textSecondary }]}>Volume by Muscle Group</Text>
        {Object.entries(volumeByMuscle).map(([group, vol]) => (
          <View key={group} style={styles.volRow}>
            <Text style={[styles.volGroup, { color: theme.text }]}>{group}</Text>
            <View style={styles.volBarWrap}>
              <View style={[styles.volBar, { backgroundColor: theme.surfaceLight }]}>
                <View style={[styles.volBarFill, { backgroundColor: theme.primary, width: `${(vol / maxVolume) * 100}%` }]} />
              </View>
            </View>
            <Text style={[styles.volVal, { color: theme.textSecondary }]}>{displayWeight(vol, settings.weightUnit)}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={styles.bestLiftsHeader}>
          <Trophy size={18} color={theme.warning} />
          <Text style={[styles.cardTitle, { color: theme.textSecondary, marginLeft: 8 }]}>Best Lifts</Text>
        </View>
        {bestLifts.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textTertiary }]}>Complete workouts to see your best lifts</Text>
        ) : (
          bestLifts.map(lift => (
            <View key={lift.name} style={styles.bestRow}>
              <Dumbbell size={16} color={theme.primary} />
              <View style={styles.bestInfo}>
                <Text style={[styles.bestName, { color: theme.text }]}>{lift.name}</Text>
                <Text style={[styles.bestDate, { color: theme.textTertiary }]}>{lift.date.split('T')[0]}</Text>
              </View>
              <Text style={[styles.bestWeight, { color: theme.primary }]}>
                {displayWeight(lift.weight, settings.weightUnit)}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '800', marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statBox: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'center', gap: 4 },
  statNum: { fontSize: 24, fontWeight: '800' },
  statLbl: { fontSize: 12, fontWeight: '600' },
  chartCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 20 },
  cardTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 },
  section: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 20 },
  volRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  volGroup: { fontSize: 14, fontWeight: '600', width: 70 },
  volBarWrap: { flex: 1 },
  volBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  volBarFill: { height: '100%', borderRadius: 4 },
  volVal: { fontSize: 13, fontWeight: '600', width: 80, textAlign: 'right' },
  bestLiftsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center', paddingVertical: 20 },
  bestRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  bestInfo: { flex: 1 },
  bestName: { fontSize: 15, fontWeight: '600' },
  bestDate: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  bestWeight: { fontSize: 16, fontWeight: '800' },
});
