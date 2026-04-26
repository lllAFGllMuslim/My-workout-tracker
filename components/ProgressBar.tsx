import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: number;
  bgColor?: string;
}

export function ProgressBar({ progress, color, height = 6, bgColor }: ProgressBarProps) {
  const { theme } = useTheme();
  const fill = color || theme.primary;
  const bg = bgColor || theme.surfaceLight;

  return (
    <View style={[styles.track, { backgroundColor: bg, height }]}>
      <View style={[styles.fill, { backgroundColor: fill, width: `${Math.min(progress * 100, 100)}%`, height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 3,
  },
});
