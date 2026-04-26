import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useApp } from '@/hooks/useAppContext';
import { exportData } from '@/utils/storage';
import { Moon, Sun, Calendar, Weight, Trash2, Download, ChevronRight } from 'lucide-react-native';

export default function SettingsScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { settings, updateSettings, resetData } = useApp();

  const handleReset = () => {
    Alert.alert('Reset All Data', 'This will permanently delete all workout logs, personal records, and settings. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset Everything',
        style: 'destructive',
        onPress: () => {
          resetData();
          Alert.alert('Done', 'All data has been reset.');
        },
      },
    ]);
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      await Share.share({ message: data, title: 'Workout Tracker Data' });
    } catch {
      Alert.alert('Error', 'Could not export data.');
    }
  };

  const startDayOptions = [
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 },
    { label: 'Saturday', value: 6 },
    { label: 'Sunday', value: 7 },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={[styles.pageTitle, { color: theme.text }]}>Settings</Text>

      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Appearance</Text>
        <TouchableOpacity style={styles.settingRow} onPress={toggleTheme} activeOpacity={0.7}>
          <View style={styles.settingLeft}>
            {isDark ? <Moon size={20} color={theme.primary} /> : <Sun size={20} color={theme.warning} />}
            <Text style={[styles.settingLabel, { color: theme.text }]}>Dark Mode</Text>
          </View>
          <View style={[styles.toggle, { backgroundColor: isDark ? theme.primary : theme.surfaceLight }]}>
            <View style={[styles.toggleKnob, { backgroundColor: '#FFF', marginLeft: isDark ? 22 : 2 }]} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Program</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Calendar size={20} color={theme.accent} />
            <Text style={[styles.settingLabel, { color: theme.text }]}>Start Day</Text>
          </View>
        </View>
        <View style={styles.dayOptions}>
          {startDayOptions.map(opt => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => updateSettings({ ...settings, startDay: opt.value })}
              style={[
                styles.dayOption,
                {
                  backgroundColor: settings.startDay === opt.value ? theme.primary : theme.surfaceLight,
                  borderColor: settings.startDay === opt.value ? theme.primary : theme.border,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayOptionText, { color: settings.startDay === opt.value ? '#FFF' : theme.textSecondary }]}>
                {opt.label.slice(0, 3)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Weight size={20} color={theme.primary} />
            <Text style={[styles.settingLabel, { color: theme.text }]}>Weight Unit</Text>
          </View>
        </View>
        <View style={styles.unitOptions}>
          <TouchableOpacity
            onPress={() => updateSettings({ ...settings, weightUnit: 'kg' })}
            style={[styles.unitOption, { backgroundColor: settings.weightUnit === 'kg' ? theme.primary : theme.surfaceLight, borderColor: settings.weightUnit === 'kg' ? theme.primary : theme.border }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.unitOptionText, { color: settings.weightUnit === 'kg' ? '#FFF' : theme.textSecondary }]}>kg</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => updateSettings({ ...settings, weightUnit: 'lb' })}
            style={[styles.unitOption, { backgroundColor: settings.weightUnit === 'lb' ? theme.primary : theme.surfaceLight, borderColor: settings.weightUnit === 'lb' ? theme.primary : theme.border }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.unitOptionText, { color: settings.weightUnit === 'lb' ? '#FFF' : theme.textSecondary }]}>lb</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Data</Text>
        <TouchableOpacity style={styles.settingRow} onPress={handleExport} activeOpacity={0.7}>
          <View style={styles.settingLeft}>
            <Download size={20} color={theme.accent} />
            <Text style={[styles.settingLabel, { color: theme.text }]}>Export Data (JSON)</Text>
          </View>
          <ChevronRight size={18} color={theme.textTertiary} />
        </TouchableOpacity>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <TouchableOpacity style={styles.settingRow} onPress={handleReset} activeOpacity={0.7}>
          <View style={styles.settingLeft}>
            <Trash2 size={20} color={theme.error} />
            <Text style={[styles.settingLabel, { color: theme.error }]}>Reset All Data</Text>
          </View>
          <ChevronRight size={18} color={theme.textTertiary} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '800', marginBottom: 20 },
  section: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 16 },
  sectionTitle: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  settingLabel: { fontSize: 16, fontWeight: '600' },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center' },
  toggleKnob: { width: 24, height: 24, borderRadius: 12 },
  dayOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 8 },
  dayOption: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  dayOptionText: { fontSize: 14, fontWeight: '700' },
  unitOptions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  unitOption: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, borderWidth: 1 },
  unitOptionText: { fontSize: 16, fontWeight: '700' },
  divider: { height: 1, marginVertical: 12 },
});
