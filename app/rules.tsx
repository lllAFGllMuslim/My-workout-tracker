import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { WORKOUT_RULES } from '@/constants/workoutPlan';
import { ChevronLeft, Shield, CircleAlert as AlertCircle } from 'lucide-react-native';
import { useRouter, Stack } from 'expo-router';

export default function RulesScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { color: theme.text }]}>Workout Rules</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollInner} showsVerticalScrollIndicator={false}>
        <View style={[styles.introCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Shield size={32} color={theme.primary} />
          <Text style={[styles.introTitle, { color: theme.text }]}>Training Principles</Text>
          <Text style={[styles.introSub, { color: theme.textSecondary }]}>
            Follow these rules every session to maximize gains and minimize injury risk.
          </Text>
        </View>

        {WORKOUT_RULES.map((rule, i) => (
          <View key={i} style={[styles.ruleCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <View style={[styles.ruleNum, { backgroundColor: theme.primary }]}>
              <Text style={styles.ruleNumText}>{i + 1}</Text>
            </View>
            <View style={styles.ruleContent}>
              <Text style={[styles.ruleText, { color: theme.text }]}>{rule}</Text>
            </View>
          </View>
        ))}

        <View style={[styles.detailCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <AlertCircle size={20} color={theme.warning} />
          <Text style={[styles.detailTitle, { color: theme.text }]}>Progressive Overload</Text>
          <Text style={[styles.detailText, { color: theme.textSecondary }]}>
            If you hit the top of the rep range for all sets with good form, increase the weight next session. If you miss the minimum rep range, keep the same weight or reduce slightly.
          </Text>
        </View>

        <View style={[styles.detailCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <Shield size={20} color={theme.accent} />
          <Text style={[styles.detailTitle, { color: theme.text }]}>Form First</Text>
          <Text style={[styles.detailText, { color: theme.textSecondary }]}>
            Never sacrifice form for heavier weight. Control the eccentric (lowering) phase with a 2-3 second tempo. Stop 1-2 reps before failure to preserve technique and reduce injury risk.
          </Text>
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
  scrollContent: { flex: 1 },
  scrollInner: { padding: 16, paddingBottom: 40 },
  introCard: { borderRadius: 20, borderWidth: 1, padding: 24, alignItems: 'center', marginBottom: 20 },
  introTitle: { fontSize: 22, fontWeight: '800', marginTop: 14 },
  introSub: { fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  ruleCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 10 },
  ruleNum: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  ruleNumText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  ruleContent: { flex: 1 },
  ruleText: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  detailCard: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 12, gap: 10 },
  detailTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  detailText: { fontSize: 14, fontWeight: '500', lineHeight: 20, marginTop: 4 },
});
