import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Play, Pause, RotateCcw } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';

interface RestTimerProps {
  duration: number;
  onComplete?: () => void;
  autoStart?: boolean;
  visible: boolean;
}

export function RestTimer({ duration, onComplete, autoStart = false, visible }: RestTimerProps) {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState(duration);
  const [running, setRunning] = useState(autoStart);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setTimeLeft(duration);
    setRunning(false);
  }, [duration]);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setRunning(false);
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, timeLeft, onComplete]);

  const toggle = () => {
    if (timeLeft === 0) {
      setTimeLeft(duration);
    }
    setRunning(!running);
  };

  const reset = () => {
    setRunning(false);
    setTimeLeft(duration);
  };

  if (!visible) return null;

  const progress = timeLeft / duration;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = minutes > 0 ? `${minutes}:${seconds.toString().padStart(2, '0')}` : `${seconds}s`;

  return (
    <View style={[styles.container, { backgroundColor: theme.restTimerBg, borderColor: theme.primary + '30' }]}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={[styles.label, { color: theme.primary }]}>Rest Timer</Text>
          <Text style={[styles.time, { color: theme.primary }]}>{display}</Text>
        </View>
        <View style={styles.controls}>
          <TouchableOpacity onPress={toggle} style={[styles.ctrlBtn, { backgroundColor: theme.primary }]} activeOpacity={0.7}>
            {running ? <Pause size={20} color="#FFF" /> : <Play size={20} color="#FFF" />}
          </TouchableOpacity>
          <TouchableOpacity onPress={reset} style={[styles.ctrlBtn, { backgroundColor: theme.surfaceLight }]} activeOpacity={0.7}>
            <RotateCcw size={16} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={[styles.progressBar, { backgroundColor: theme.surfaceLight }]}>
        <View style={[styles.progressFill, { backgroundColor: theme.primary, width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  time: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    gap: 8,
  },
  ctrlBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
