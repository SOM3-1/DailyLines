import React from 'react';
import { View, StyleSheet, useColorScheme } from 'react-native';
import { darkThemeColors, lightThemeColors } from '../theme/colors';

type Props = {
  lineHeight?: number;
  marginLeft?: number;
};

// Lightweight ruled background; swaps palette per theme. For large lists, prefer virtualization on parent.
export default function NotebookBackground({ lineHeight = 28, marginLeft = 56 }: Props) {
  const isDark = useColorScheme() === 'dark';
  const palette = isDark ? darkThemeColors : lightThemeColors;
  const lineCount = 160; // covers tall screens; parent scroll supplies more lines visually
  const lines = Array.from({ length: lineCount });

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.page }]}>
      <View style={[styles.margin, { backgroundColor: palette.margin, left: marginLeft }]} />
      {lines.map((_, idx) => (
        <View
          // eslint-disable-next-line react/no-array-index-key
          key={idx}
          style={[
            styles.line,
            {
              top: idx * lineHeight,
              borderBottomColor: palette.line,
              height: lineHeight,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  margin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 64,
    width: 2,
    opacity: 0.4,
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomWidth: 1,
  },
});
