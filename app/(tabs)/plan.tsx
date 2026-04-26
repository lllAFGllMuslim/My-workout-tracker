import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/hooks/useAppContext';
import { WorkoutDay, Exercise, DEFAULT_WORKOUT_DAYS } from '@/constants/workoutPlan';
import { generateId } from '@/utils/storage';
import { ChevronRight, ChevronDown, Plus, Trash2, CreditCard as Edit3, X, Check, Dumbbell, Clock, Hash } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function PlanScreen() {
  const { theme } = useTheme();
  const { days, updateDays } = useApp();
  const router = useRouter();
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [editingExercise, setEditingExercise] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Exercise>>({});

  const toggleDay = (dayId: string) => {
    setExpandedDay(expandedDay === dayId ? null : dayId);
  };

  const startEdit = (exercise: Exercise) => {
    setEditingExercise(exercise.id);
    setEditForm({ ...exercise });
  };

  const saveEdit = (dayId: string, exerciseId: string) => {
    const newDays = days.map(d => {
      if (d.id !== dayId) return d;
      return {
        ...d,
        exercises: d.exercises.map(ex =>
          ex.id === exerciseId ? { ...ex, ...editForm } as Exercise : ex
        ),
      };
    });
    updateDays(newDays);
    setEditingExercise(null);
    setEditForm({});
  };

  const deleteExercise = (dayId: string, exerciseId: string) => {
    Alert.alert('Delete Exercise', 'Remove this exercise from the plan?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          const newDays = days.map(d => {
            if (d.id !== dayId) return d;
            return { ...d, exercises: d.exercises.filter(ex => ex.id !== exerciseId) };
          });
          updateDays(newDays);
        },
      },
    ]);
  };

  const addExercise = (dayId: string) => {
    const newExercise: Exercise = {
      id: generateId(),
      name: 'New Exercise',
      sets: 3,
      minReps: 8,
      maxReps: 12,
      restSeconds: 90,
      order: (days.find(d => d.id === dayId)?.exercises.length || 0) + 1,
    };
    const newDays = days.map(d => {
      if (d.id !== dayId) return d;
      return { ...d, exercises: [...d.exercises, newExercise] };
    });
    updateDays(newDays);
    setEditingExercise(newExercise.id);
    setEditForm({ ...newExercise });
  };

  const resetPlan = () => {
    Alert.alert('Reset Plan', 'Reset to the default workout plan? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => updateDays(DEFAULT_WORKOUT_DAYS),
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>Workout Plan</Text>
        <TouchableOpacity onPress={resetPlan} style={[styles.resetBtn, { backgroundColor: theme.surfaceLight }]}>
          <Text style={[styles.resetBtnText, { color: theme.textTertiary }]}>Reset</Text>
        </TouchableOpacity>
      </View>

      {days.map(day => {
        const isExpanded = expandedDay === day.id;
        return (
          <View key={day.id} style={[styles.dayCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <TouchableOpacity style={styles.dayHeader} onPress={() => toggleDay(day.id)} activeOpacity={0.7}>
              <View style={styles.dayHeaderLeft}>
                <View style={[styles.dayBadge, { backgroundColor: day.isRest ? theme.surfaceLight : theme.primary }]}>
                  <Text style={[styles.dayBadgeText, { color: day.isRest ? theme.textTertiary : '#FFF' }]}>{day.dayNumber}</Text>
                </View>
                <View>
                  <Text style={[styles.dayName, { color: theme.text }]}>Day {day.dayNumber}</Text>
                  <Text style={[styles.daySub, { color: theme.textSecondary }]}>{day.name}</Text>
                </View>
              </View>
              {isExpanded ? <ChevronDown size={20} color={theme.textTertiary} /> : <ChevronRight size={20} color={theme.textTertiary} />}
            </TouchableOpacity>

            {isExpanded && !day.isRest && (
              <View style={styles.exercisesList}>
                {day.exercises.map((ex, i) => (
                  <View key={ex.id} style={[styles.exerciseItem, { borderColor: theme.border }]}>
                    {editingExercise === ex.id ? (
                      <View style={styles.editForm}>
                        <TextInput
                          style={[styles.editInput, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                          value={editForm.name}
                          onChangeText={t => setEditForm({ ...editForm, name: t })}
                          placeholder="Exercise name"
                          placeholderTextColor={theme.textTertiary}
                        />
                        <View style={styles.editRow}>
                          <View style={styles.editField}>
                            <Text style={[styles.editLabel, { color: theme.textTertiary }]}>Sets</Text>
                            <TextInput
                              style={[styles.editInputSmall, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                              value={String(editForm.sets || '')}
                              onChangeText={t => setEditForm({ ...editForm, sets: parseInt(t) || 0 })}
                              keyboardType="number-pad"
                            />
                          </View>
                          <View style={styles.editField}>
                            <Text style={[styles.editLabel, { color: theme.textTertiary }]}>Min Reps</Text>
                            <TextInput
                              style={[styles.editInputSmall, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                              value={String(editForm.minReps || '')}
                              onChangeText={t => setEditForm({ ...editForm, minReps: parseInt(t) || 0 })}
                              keyboardType="number-pad"
                            />
                          </View>
                          <View style={styles.editField}>
                            <Text style={[styles.editLabel, { color: theme.textTertiary }]}>Max Reps</Text>
                            <TextInput
                              style={[styles.editInputSmall, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                              value={String(editForm.maxReps || '')}
                              onChangeText={t => setEditForm({ ...editForm, maxReps: parseInt(t) || 0 })}
                              keyboardType="number-pad"
                            />
                          </View>
                          <View style={styles.editField}>
                            <Text style={[styles.editLabel, { color: theme.textTertiary }]}>Rest (s)</Text>
                            <TextInput
                              style={[styles.editInputSmall, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.inputBorder }]}
                              value={String(editForm.restSeconds || '')}
                              onChangeText={t => setEditForm({ ...editForm, restSeconds: parseInt(t) || 0 })}
                              keyboardType="number-pad"
                            />
                          </View>
                        </View>
                        <View style={styles.editActions}>
                          <TouchableOpacity onPress={() => saveEdit(day.id, ex.id)} style={[styles.editSave, { backgroundColor: theme.primary }]}>
                            <Check size={16} color="#FFF" />
                            <Text style={styles.editSaveText}>Save</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => setEditingExercise(null)} style={[styles.editCancel, { backgroundColor: theme.surfaceLight }]}>
                            <X size={16} color={theme.textSecondary} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.exerciseContent}>
                        <View style={styles.exerciseMain}>
                          <Text style={[styles.exNum, { color: theme.textTertiary }]}>{i + 1}.</Text>
                          <View style={styles.exInfo}>
                            <Text style={[styles.exName, { color: theme.text }]}>{ex.name}</Text>
                            <View style={styles.exMeta}>
                              <Hash size={12} color={theme.textTertiary} />
                              <Text style={[styles.exMetaText, { color: theme.textTertiary }]}>{ex.sets}x{ex.minReps}-{ex.maxReps}</Text>
                              <Clock size={12} color={theme.textTertiary} />
                              <Text style={[styles.exMetaText, { color: theme.textTertiary }]}>{Math.floor(ex.restSeconds / 60)}:{(ex.restSeconds % 60).toString().padStart(2, '0')}</Text>
                            </View>
                          </View>
                        </View>
                        <View style={styles.exActions}>
                          <TouchableOpacity onPress={() => startEdit(ex)} style={styles.exActionBtn}>
                            <Edit3 size={16} color={theme.textTertiary} />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => deleteExercise(day.id, ex.id)} style={styles.exActionBtn}>
                            <Trash2 size={16} color={theme.error} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                ))}
                <TouchableOpacity onPress={() => addExercise(day.id)} style={[styles.addBtn, { backgroundColor: theme.surfaceLight, borderColor: theme.border }]}>
                  <Plus size={18} color={theme.primary} />
                  <Text style={[styles.addBtnText, { color: theme.primary }]}>Add Exercise</Text>
                </TouchableOpacity>
              </View>
            )}

            {isExpanded && day.isRest && (
              <View style={styles.restContent}>
                <Text style={[styles.restText, { color: theme.textTertiary }]}>Recovery day. No exercises scheduled.</Text>
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  pageTitle: { fontSize: 28, fontWeight: '800' },
  resetBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  resetBtnText: { fontSize: 13, fontWeight: '600' },
  dayCard: { borderRadius: 16, borderWidth: 1, marginBottom: 10, overflow: 'hidden' },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  dayHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  dayBadge: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dayBadgeText: { fontSize: 14, fontWeight: '800' },
  dayName: { fontSize: 16, fontWeight: '700' },
  daySub: { fontSize: 13, fontWeight: '500', marginTop: 2 },
  exercisesList: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  exerciseItem: { borderRadius: 12, borderWidth: 1, padding: 12 },
  exerciseContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exerciseMain: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  exNum: { fontSize: 14, fontWeight: '700', width: 20 },
  exInfo: { flex: 1 },
  exName: { fontSize: 15, fontWeight: '600' },
  exMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  exMetaText: { fontSize: 12, fontWeight: '500' },
  exActions: { flexDirection: 'row', gap: 8 },
  exActionBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  editForm: { gap: 10 },
  editRow: { flexDirection: 'row', gap: 8 },
  editField: { flex: 1 },
  editLabel: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
  editInput: { borderWidth: 1, borderRadius: 10, padding: 10, fontSize: 15, fontWeight: '600' },
  editInputSmall: { borderWidth: 1, borderRadius: 8, padding: 8, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  editActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  editSave: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  editSaveText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  editCancel: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, borderWidth: 1, paddingVertical: 14, marginTop: 4 },
  addBtnText: { fontSize: 14, fontWeight: '700' },
  restContent: { padding: 16 },
  restText: { fontSize: 14, fontWeight: '500' },
});
