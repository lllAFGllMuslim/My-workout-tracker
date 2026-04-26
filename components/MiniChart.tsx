import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';

interface MiniChartProps {
  data: number[];
  labels?: string[];
  color?: string;
  fillColor?: string;
  height?: number;
  showDots?: boolean;
  showLabels?: boolean;
  title?: string;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

export function MiniChart({
  data,
  labels,
  color,
  fillColor,
  height = 120,
  showDots = true,
  showLabels = false,
  title,
}: MiniChartProps) {
  const { theme } = useTheme();
  const lineColor = color || theme.chartLine;
  const fillCol = fillColor || theme.chartFill;

  if (data.length === 0) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No data yet</Text>
      </View>
    );
  }

  const chartWidth = SCREEN_WIDTH - 64;
  const padding = 24;
  const graphWidth = chartWidth - padding * 2;
  const graphHeight = height - padding * 2;

  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const range = maxVal - minVal || 1;

  const points = data.map((val, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * graphWidth;
    const y = padding + graphHeight - ((val - minVal) / range) * graphHeight;
    return { x, y, val };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
  const fillPoints = `${padding},${padding + graphHeight} ${polylinePoints} ${padding + graphWidth},${padding + graphHeight}`;

  return (
    <View style={styles.container}>
      {title && <Text style={[styles.title, { color: theme.textSecondary }]}>{title}</Text>}
      <Svg width={chartWidth} height={height}>
        {data.length > 1 && (
          <Polyline points={fillPoints} fill={fillCol} stroke="none" />
        )}
        {data.length > 1 && (
          <Polyline points={polylinePoints} fill="none" stroke={lineColor} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        )}
        {showDots &&
          points.map((p, i) => (
            <Circle key={i} cx={p.x} cy={p.y} r={4} fill={lineColor} stroke={theme.card} strokeWidth={2} />
          ))}
        {showLabels &&
          points.map((p, i) => {
            const label = labels?.[i] || '';
            return (
              <SvgText key={i} x={p.x} y={height - 4} fill={theme.textTertiary} fontSize={10} textAnchor="middle">
                {label}
              </SvgText>
            );
          })}
        <SvgText x={padding} y={padding - 6} fill={theme.textTertiary} fontSize={10}>
          {maxVal}
        </SvgText>
        <SvgText x={padding} y={padding + graphHeight + 14} fill={theme.textTertiary} fontSize={10}>
          {minVal}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  empty: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    alignSelf: 'flex-start',
    marginLeft: 24,
  },
});
