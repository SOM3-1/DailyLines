import React, { useState } from 'react';
import { Alert, Pressable, View, Text, StyleSheet, useColorScheme } from 'react-native';
import { darkThemeColors, lightThemeColors } from '../theme/colors';
import ThemeToggle from '../components/ThemeToggle';

export default function SettingsScreen() {
  const isDark = useColorScheme() === 'dark';
  const palette = isDark ? darkThemeColors : lightThemeColors;
  const [themePreference, setThemePreference] = useState<'system' | 'light' | 'dark'>('system');

  return (
    <View style={[styles.container, { backgroundColor: palette.page }]}>
      <Text style={[styles.heading, { color: palette.textPrimary }]}>Settings</Text>

      <Text style={[styles.subheading, { color: palette.textPrimary }]}>Theme</Text>
      <ThemeToggle value={themePreference} onChange={setThemePreference} />
      <Text style={[styles.item, { color: palette.textSecondary }]}>
        Theme affects background, ruled lines, text, and accents. Content is unchanged.
      </Text>

      <Text style={[styles.subheading, { color: palette.textPrimary }]}>Backup & Export</Text>
      <View style={styles.actions}>
        <Pressable
          onPress={() => Alert.alert('Export', 'Backup/PDF export wiring coming soon.')}
          style={[styles.button, { borderColor: palette.line }]}
        >
          <Text style={{ color: palette.textSecondary }}>Export / Backup</Text>
        </Pressable>
        <Pressable
          onPress={() => Alert.alert('Import', 'Backup import (with checksum) coming soon.')}
          style={[styles.button, { borderColor: palette.line }]}
        >
          <Text style={{ color: palette.textSecondary }}>Import Backup</Text>
        </Pressable>
      </View>

      <Text style={[styles.subheading, { color: palette.textPrimary }]}>Info</Text>
      <Text style={[styles.item, { color: palette.textSecondary }]}>
        Default sort is last modified; change on Home with chips.
      </Text>
      <Text style={[styles.item, { color: palette.textSecondary }]}>
        Accessibility: text honors system font/bold settings; icons will scale accordingly.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
  },
  item: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 12,
  },
  button: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
