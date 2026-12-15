import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, RefreshCw } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';

export interface ErrorRetryProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry: () => void;
}

export function ErrorRetry({
  title = 'Unable to load data',
  message,
  retryLabel = 'Try Again',
  onRetry,
}: ErrorRetryProps) {
  const { colors } = useTheme();

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        { backgroundColor: colors.bgSurface, borderColor: colors.statusDanger },
      ]}
    >
      <View style={styles.iconWrapper}>
        <AlertTriangle size={24} color={colors.statusDanger} />
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>

      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        style={[
          styles.button,
          { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle },
        ]}
      >
        <RefreshCw size={16} color={colors.textPrimary} />
        <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
          {retryLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  iconWrapper: {
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    marginTop: 6,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  button: {
    marginTop: 16,
    minHeight: 44,
    minWidth: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
