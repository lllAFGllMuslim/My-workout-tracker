import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface SliderInputProps {
  value: number | null;
  onChange: (val: number) => void;
  min: number;
  max: number;
  labels?: string[];
}

export function SliderInput({ value, onChange, min, max, labels }: SliderInputProps) {
  const { theme } = useTheme();
  const steps = max - min + 1;
  const currentVal = value ?? min;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {Array.from({ length: steps }, (_, i) => {
          const val = min + i;
          const isSelected = val === currentVal;
          return (
            <TouchableOpacity
              key={val}
              onPress={() => onChange(val)}
              style={[
                styles.step,
                {
                  backgroundColor: isSelected ? theme.primary : theme.surfaceLight,
                  borderColor: isSelected ? theme.primary : theme.border,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.stepLabel,
                  { color: isSelected ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {labels?.[i] || val}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  step: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  stepLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
});
