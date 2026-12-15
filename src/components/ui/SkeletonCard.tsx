import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export interface SkeletonCardProps {
  lines?: number;
}

export function SkeletonCard({ lines = 3 }: SkeletonCardProps) {
  const { colors } = useTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading content"
      style={[
        styles.card,
        { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.titleBar, { backgroundColor: colors.brandTint }]} />
        <View style={[styles.badgeBar, { backgroundColor: colors.brandTint }]} />
      </View>

      <View style={styles.lines}>
        {Array.from({ length: lines }).map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.line,
              {
                backgroundColor: colors.brandTint,
                width: idx === lines - 1 ? '65%' : '100%',
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleBar: {
    height: 18,
    width: '55%',
    borderRadius: 6,
  },
  badgeBar: {
    height: 18,
    width: 64,
    borderRadius: 9,
  },
  lines: {
    gap: 10,
  },
  line: {
    height: 13,
    borderRadius: 6,
  },
});
