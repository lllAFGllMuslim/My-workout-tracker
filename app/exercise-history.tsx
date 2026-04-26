import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/hooks/useAppContext';
import { getExerciseHistory, displayWeight } from '@/utils/storage';
import { MiniChart } from '@/components/MiniChart';
import { Trophy, TrendingUp, Calendar, Dumbbell, ChevronLeft } from 'lucide-react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';

export default function ExerciseHistoryScreen() {
  const { theme } = useTheme();
  const { logs, settings, records } = useApp();
  const router = useRouter();
  const params = useLocalSearchParams();
  const exerciseName = (params.name as string) || '';

  const history = useMemo(() => getExerciseHistory(logs, exerciseName), [logs, exerciseName]);
  const pr = useMemo(() => records.find(r => r.exerciseName === exerciseName), [records, exerciseName]);

  const weightData = history.map(h => h.weight);
  const repsData = history.map(h => h.reps);
  const dateLabels = history.map(h => {
    const d = new Date(h.date);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { color: theme.text }]} numberOfLines={1}>{exerciseName}</Text>
          <Text style={[styles.topBarSub, { color: theme.textSecondary }]}>{history.length} sessions logged</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollInner} showsVerticalScrollIndicator={false}>
        {pr && (
          <View style={[styles.prCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <Trophy size={24} color={theme.warning} />
            <View style={styles.prInfo}>
              <Text style={[styles.prLabel, { color: theme.textSecondary }]}>Personal Record</Text>
              <Text style={[styles.prValue, { color: theme.text }]}>{displayWeight(pr.bestWeight, settings.weightUnit)} x {pr.bestReps} reps</Text>
              <Text style={[styles.prDate, { color: theme.textTertiary }]}>{pr.bestWeightDate.split('T')[0]}</Text>
            </View>
          </View>
        )}

        {history.length > 0 && (
          <>
            <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.chartTitle, { color: theme.textSecondary }]}>Weight Progression</Text>
              <MiniChart data={weightData} labels={dateLabels} height={140} color={theme.chartLine} fillColor={theme.chartFill} />
            </View>

            <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
              <Text style={[styles.chartTitle, { color: theme.textSecondary }]}>Reps Progression</Text>
              <MiniChart data={repsData} labels={dateLabels} height={140} color={theme.chartAccent} fillColor="rgba(16, 185, 129, 0.1)" />
            </View>
          </>
        )}

        <View style={[styles.logSection, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Text style={[styles.logTitle, { color: theme.textSecondary }]}>Session History</Text>
          {history.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No sessions logged yet</Text>
          ) : (
            [...history].reverse().map((h, i) => (
              <View key={i} style={[styles.logRow, i < history.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
                <View style={styles.logLeft}>
                  <Calendar size={14} color={theme.textTertiary} />
                  <Text style={[styles.logDate, { color: theme.textSecondary }]}>{h.date.split('T')[0]}</Text>
                </View>
                <View style={styles.logRight}>
                  <Text style={[styles.logWeight, { color: theme.text }]}>{displayWeight(h.weight, settings.weightUnit)}</Text>
                  <Text style={[styles.logReps, { color: theme.textTertiary }]}>x {h.reps}</Text>
                  <Text style={[styles.logSets, { color: theme.textTertiary }]}>({h.sets} sets)</Text>
                </View>
              </View>
            ))
          )}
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
  scrollContent: { flex: 1 },
  scrollInner: { padding: 16, paddingBottom: 40 },
  prCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 16 },
  prInfo: { flex: 1 },
  prLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  prValue: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  prDate: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  chartCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  chartTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  logSection: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 16 },
  logTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 },
  emptyText: { fontSize: 14, fontWeight: '500', textAlign: 'center', paddingVertical: 20 },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  logLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logDate: { fontSize: 14, fontWeight: '600' },
  logRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logWeight: { fontSize: 15, fontWeight: '700' },
  logReps: { fontSize: 14, fontWeight: '600' },
  logSets: { fontSize: 12, fontWeight: '500' },
});
