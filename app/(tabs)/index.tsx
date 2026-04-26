import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/hooks/useAppContext';
import { getTodayDayNumber, displayWeight } from '@/utils/storage';
import { WORKOUT_RULES } from '@/constants/workoutPlan';
import { ProgressBar } from '@/components/ProgressBar';
import { WorkoutCard } from '@/components/WorkoutCard';
import { Dumbbell, Calendar, Flame, ChevronRight, Info, Moon, Zap } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { logs, days, settings } = useApp();
  const router = useRouter();

  const todayDayNum = getTodayDayNumber(settings.startDay);
  const todayWorkout = days.find(d => d.dayNumber === todayDayNum);

  const completedThisWeek = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + settings.startDay);
    startOfWeek.setHours(0, 0, 0, 0);
    return logs.filter(l => {
      const logDate = new Date(l.date);
      return logDate >= startOfWeek && l.completed;
    }).length;
  }, [logs, settings.startDay]);

  const totalWorkouts = logs.filter(l => l.completed).length;
  const currentStreak = useMemo(() => {
    let streak = 0;
    const sorted = [...logs].filter(l => l.completed).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 60; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      const hasLog = sorted.some(l => l.date.startsWith(dateStr));
      if (hasLog) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }, [logs]);

  const isRestDay = todayWorkout?.isRest ?? false;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>Workout Tracker</Text>
          <Text style={[styles.dayTitle, { color: theme.text }]}>
            Day {todayDayNum} — {todayWorkout?.name || 'Rest'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/rules')}
          style={[styles.infoBtn, { backgroundColor: theme.surfaceLight, borderColor: theme.border }]}
          activeOpacity={0.7}
        >
          <Info size={20} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      {isRestDay ? (
        <View style={[styles.restCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Moon size={40} color={theme.primary} />
          <Text style={[styles.restTitle, { color: theme.text }]}>Rest Day</Text>
          <Text style={[styles.restSub, { color: theme.textSecondary }]}>
            Recovery is when muscles grow. Use this time to stretch, hydrate, and prepare for your next session.
          </Text>
          <View style={styles.tipsRow}>
            {['Stretch 15-20 min', 'Drink 3L+ water', 'Get 8h sleep', 'Light walk'].map((tip, i) => (
              <View key={i} style={[styles.tipChip, { backgroundColor: theme.surfaceLight }]}>
                <Text style={[styles.tipText, { color: theme.textSecondary }]}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: theme.primary }]}
            onPress={() => router.push({ pathname: '/workout', params: { dayNumber: todayDayNum } })}
            activeOpacity={0.8}
          >
            <Dumbbell size={24} color="#FFF" />
            <Text style={styles.startBtnText}>Start Workout</Text>
          </TouchableOpacity>

          {todayWorkout && (
            <View style={styles.exercisesPreview}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Today's Exercises</Text>
              {todayWorkout.exercises.map((ex, i) => (
                <View key={ex.id} style={[styles.exerciseRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                  <View style={[styles.exerciseNum, { backgroundColor: theme.surfaceLight }]}>
                    <Text style={[styles.exerciseNumText, { color: theme.textSecondary }]}>{i + 1}</Text>
                  </View>
                  <View style={styles.exerciseInfo}>
                    <Text style={[styles.exerciseName, { color: theme.text }]}>{ex.name}</Text>
                    <Text style={[styles.exerciseDetail, { color: theme.textTertiary }]}>
                      {ex.sets} sets x {ex.minReps}-{ex.maxReps} reps
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </>
      )}

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Flame size={20} color={theme.warning} />
          <Text style={[styles.statValue, { color: theme.text }]}>{currentStreak}</Text>
          <Text style={[styles.statLabel, { color: theme.textTertiary }]}>Day Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Calendar size={20} color={theme.accent} />
          <Text style={[styles.statValue, { color: theme.text }]}>{totalWorkouts}</Text>
          <Text style={[styles.statLabel, { color: theme.textTertiary }]}>Total Workouts</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Zap size={20} color={theme.primary} />
          <Text style={[styles.statValue, { color: theme.text }]}>{completedThisWeek}/5</Text>
          <Text style={[styles.statLabel, { color: theme.textTertiary }]}>This Week</Text>
        </View>
      </View>

      <View style={[styles.weeklyProgress, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Weekly Progress</Text>
        <View style={styles.weekRow}>
          {days.map(day => {
            const isCompleted = logs.some(l => l.dayNumber === day.dayNumber && l.completed);
            const isToday = day.dayNumber === todayDayNum;
            return (
              <View key={day.id} style={styles.dayDot}>
                <View
                  style={[
                    styles.dotCircle,
                    {
                      backgroundColor: isCompleted ? theme.completed : isToday ? theme.primary : theme.surfaceLight,
                      borderColor: isToday ? theme.primaryLight : 'transparent',
                      borderWidth: isToday ? 2 : 0,
                    },
                  ]}
                >
                  <Text style={[styles.dotText, { color: isCompleted || isToday ? '#FFF' : theme.textTertiary }]}>
                    {day.dayNumber}
                  </Text>
                </View>
                <Text style={[styles.dotLabel, { color: isToday ? theme.primary : theme.textTertiary }]}>
                  {day.isRest ? 'R' : 'W'}
                </Text>
              </View>
            );
          })}
        </View>
        <ProgressBar progress={completedThisWeek / 5} color={theme.completed} />
        <Text style={[styles.progressText, { color: theme.textTertiary }]}>
          {completedThisWeek} of 5 training days completed
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  dayTitle: { fontSize: 26, fontWeight: '800', marginTop: 4 },
  infoBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  restCard: { borderRadius: 20, borderWidth: 1, padding: 28, alignItems: 'center', marginBottom: 20 },
  restTitle: { fontSize: 24, fontWeight: '800', marginTop: 16 },
  restSub: { fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  tipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20, justifyContent: 'center' },
  tipChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  tipText: { fontSize: 13, fontWeight: '600' },
  startBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, borderRadius: 16, paddingVertical: 18, marginBottom: 24 },
  startBtnText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  exercisesPreview: { marginBottom: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 8 },
  exerciseNum: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  exerciseNumText: { fontSize: 14, fontWeight: '700' },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 15, fontWeight: '600' },
  exerciseDetail: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  weeklyProgress: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 20 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  dayDot: { alignItems: 'center', gap: 6 },
  dotCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dotText: { fontSize: 13, fontWeight: '700' },
  dotLabel: { fontSize: 10, fontWeight: '600' },
  progressText: { fontSize: 13, fontWeight: '500', marginTop: 8, textAlign: 'center' },
});
