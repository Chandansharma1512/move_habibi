import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '@/src/theme/tokens';

export function SkeletonTile() {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.image, { opacity }]} />
      <Animated.View style={[styles.line, { opacity, width: '78%' }]} />
      <Animated.View style={[styles.lineShort, { opacity, width: '42%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    minWidth: 148,
    backgroundColor: colors.paper,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    gap: spacing.sm,
    paddingBottom: 12,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: colors.line,
  },
  line: {
    height: 16,
    borderRadius: 3,
    backgroundColor: colors.line,
    marginHorizontal: 12,
  },
  lineShort: {
    height: 12,
    borderRadius: 3,
    backgroundColor: colors.line,
    marginHorizontal: 12,
  },
});
