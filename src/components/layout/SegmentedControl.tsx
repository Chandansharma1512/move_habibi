import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors, radii } from '@/src/theme/tokens';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.wrap}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.item, active && styles.itemActive]}
          >
            <AppText
              variant="label"
              style={{
                color: active ? colors.paper : colors.ink,
                fontSize: 13,
              }}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 0,
    alignSelf: 'flex-start',
    backgroundColor: colors.paperWarm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 3,
  },
  item: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: radii.sm,
    backgroundColor: 'transparent',
  },
  itemActive: {
    backgroundColor: colors.chipActive,
  },
});
