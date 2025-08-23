// components/SegmentedControl.tsx
import { Currency } from '@/types';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  options: Currency[];
  value: Currency;
  onChange: (value: Currency) => void;
};

export function SegmentedControl({ options, value, onChange }: Props) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option}
          style={[styles.option, value === option && styles.selectedOption]}
          onPress={() => onChange(option)}
        >
          <Text style={[styles.text, value === option && styles.selectedText]}>
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 2,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 7,
  },
  selectedOption: {
    backgroundColor: '#666',
  },
  text: {
    color: '#fff',
    fontWeight: '600',
  },
  selectedText: {
    color: '#fff',
  },
});