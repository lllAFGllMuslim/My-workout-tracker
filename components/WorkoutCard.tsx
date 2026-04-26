import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Check } from 'lucide-react-native';

interface WorkoutCardProps {
  title: string;
  subtitle?: string;
  rightText?: string;
  completed?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
}

export function WorkoutCard({ title, subtitle, rightText, completed, onPress, children }: WorkoutCardProps) {
  const { theme } = useTheme();

  const content = (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          {completed && (
            <View style={[styles.checkBadge, { backgroundColor: theme.completedBg }]}>
              <Check size={14} color={theme.completed} strokeWidth={3} />
            </View>
          )}
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>{title}</Text>
        </View>
        {subtitle && <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>}
        {rightText && <Text style={[styles.rightText, { color: theme.textTertiary }]}>{rightText}</Text>}
      </View>
      {children}
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{content}</TouchableOpacity>;
  }
  return content;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  checkBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
  },
  rightText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
