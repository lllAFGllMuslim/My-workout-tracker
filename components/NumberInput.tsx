import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';

interface NumberInputProps {
  value: number | null;
  onChange: (val: number | null) => void;
  step?: number;
  min?: number;
  max?: number;
  unit?: string;
  size?: 'small' | 'medium' | 'large';
}

export function NumberInput({ value, onChange, step = 2.5, min = 0, max = 999, unit, size = 'medium' }: NumberInputProps) {
  const { theme } = useTheme();
  const displayVal = value !== null ? value : '--';
  const btnSize = size === 'large' ? 48 : size === 'medium' ? 40 : 32;
  const fontSize = size === 'large' ? 20 : size === 'medium' ? 16 : 14;

  const increment = () => {
    const current = value ?? 0;
    const next = Math.round((current + step) * 100) / 100;
    if (next <= max) onChange(next);
  };

  const decrement = () => {
    const current = value ?? 0;
    const next = Math.round((current - step) * 100) / 100;
    if (next >= min) onChange(next);
  };

  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={decrement}
        style={[styles.btn, { width: btnSize, height: btnSize, backgroundColor: theme.surfaceLight, borderColor: theme.border }]}
        activeOpacity={0.7}
      >
        <Minus size={size === 'large' ? 22 : 18} color={theme.text} strokeWidth={2} />
      </TouchableOpacity>
      <View style={[styles.valueContainer, { minWidth: size === 'large' ? 80 : 56 }]}>
        <Text style={[styles.value, { color: theme.text, fontSize }]}>{displayVal}</Text>
        {unit && <Text style={[styles.unit, { color: theme.textTertiary, fontSize: fontSize - 4 }]}>{unit}</Text>}
      </View>
      <TouchableOpacity
        onPress={increment}
        style={[styles.btn, { width: btnSize, height: btnSize, backgroundColor: theme.primary, borderColor: theme.primary }]}
        activeOpacity={0.7}
      >
        <Plus size={size === 'large' ? 22 : 18} color="#FFFFFF" strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  btn: {
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  valueContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  value: {
    fontWeight: '700',
    textAlign: 'center',
  },
  unit: {
    fontWeight: '500',
    marginTop: -2,
  },
});
