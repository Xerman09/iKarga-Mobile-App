import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import { DownloadCloud, RefreshCw } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';

type OtaStatus = 'idle' | 'available' | 'downloading' | 'ready';

export function OtaUpdateBanner() {
  const { colors } = useTheme();
  const [status, setStatus] = useState<OtaStatus>('idle');

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) {
      return;
    }

    let mounted = true;
    Updates.checkForUpdateAsync()
      .then((result) => {
        if (mounted && result.isAvailable) {
          setStatus('available');
        }
      })
      .catch(() => {
        // Silently ignore OTA check failures when offline
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleDownloadAndReload = useCallback(async () => {
    if (status === 'downloading') {
      return;
    }

    setStatus('downloading');
    try {
      await Updates.fetchUpdateAsync();
      setStatus('ready');
      await Updates.reloadAsync();
    } catch {
      setStatus('available');
    }
  }, [status]);

  if (status === 'idle') {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.banner,
        { backgroundColor: colors.brandNavy, borderColor: colors.brandAccent },
      ]}
    >
      <View style={styles.leftRow}>
        <DownloadCloud size={18} color={colors.brandAccent} />
        <Text style={styles.text}>
          {status === 'downloading'
            ? 'Downloading iKarga update...'
            : status === 'ready'
              ? 'Applying update...'
              : 'A new iKarga update is ready.'}
        </Text>
      </View>

      <Pressable
        onPress={handleDownloadAndReload}
        disabled={status === 'downloading'}
        accessibilityRole="button"
        style={[styles.button, { backgroundColor: colors.brandPrimary }]}
      >
        <RefreshCw size={14} color="#FFFFFF" />
        <Text style={styles.buttonText}>
          {status === 'downloading' ? 'Updating' : 'Update'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 48,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 10,
    borderLeftWidth: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  text: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },
  button: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
