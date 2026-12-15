import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RefreshCw, WifiOff } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';

export interface OfflineBannerProps {
  visible: boolean;
  message?: string;
  onRetry?: () => void;
}

export function OfflineBanner({
  visible,
  message = 'You are offline. Showing cached station prices.',
  onRetry,
}: OfflineBannerProps) {
  const { colors } = useTheme();

  if (!visible) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.banner,
        { backgroundColor: colors.brandNavy, borderColor: colors.statusAlert },
      ]}
    >
      <View style={styles.leftRow}>
        <WifiOff size={18} color={colors.statusAlert} />
        <Text style={styles.message}>{message}</Text>
      </View>

      {onRetry ? (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="Retry connection"
          style={styles.retryButton}
        >
          <RefreshCw size={16} color="#FFFFFF" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 48,
    borderRadius: 10,
    borderLeftWidth: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  message: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '500',
  },
  retryButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
