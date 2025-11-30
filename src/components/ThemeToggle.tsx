import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';

type ThemeOption = 'system' | 'light' | 'dark';

type Props = {
  value: ThemeOption;
  onChange: (value: ThemeOption) => void;
};

export default function ThemeToggle({ value, onChange }: Props) {
  const options: { key: ThemeOption; label: string }[] = [
    { key: 'system', label: 'System' },
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
  ];
  return (
    <View style={styles.row}>
      {options.map(opt => (
        <Pressable
          key={opt.key}
          onPress={() => onChange(opt.key)}
          style={[
            styles.chip,
            {
              backgroundColor: value === opt.key ? '#2F6B95' : 'transparent',
              borderColor: value === opt.key ? '#2F6B95' : '#ccc',
            },
          ]}
        >
          <Text style={{ color: value === opt.key ? '#fff' : '#4a4a4a', fontWeight: '600' }}>
            {opt.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
});
