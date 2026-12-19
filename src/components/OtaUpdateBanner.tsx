import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import { DownloadCloud, RefreshCw, X } from 'lucide-react-native';
import appConfig from '../../app.json';
import { getApiBaseUrl } from '../services/apiClient';
import { ensureSslPinning } from '../services/sslPinning';
import { useTheme } from '../theme/ThemeContext';
import { isNewerVersion } from '../utils/semver';

type UpdateSource = 'ota' | 'release' | null;
type UpdateStatus = 'idle' | 'available' | 'downloading' | 'ready' | 'error';

export interface OtaUpdateBannerProps {
  /** Optional override for tests or previewing the modal state. */
  initialAvailable?: {
    version?: string;
    releaseNotes?: string;
    source?: 'ota' | 'release';
  };
}

const CURRENT_VERSION = appConfig.expo.version || '1.0.4';

export function OtaUpdateBanner({ initialAvailable }: OtaUpdateBannerProps = {}) {
  const { colors } = useTheme();
  const [status, setStatus] = useState<UpdateStatus>(initialAvailable ? 'available' : 'idle');
  const [source, setSource] = useState<UpdateSource>(initialAvailable?.source ?? null);
  const [latestVersion, setLatestVersion] = useState<string | null>(
    initialAvailable?.version ?? null
  );
  const [releaseNotes, setReleaseNotes] = useState<string>(
    initialAvailable?.releaseNotes ??
      'Includes the latest verified fuel price improvements, performance upgrades, and security fixes.'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (initialAvailable) {
      return;
    }

    let mounted = true;

    async function checkUpdates() {
      // 1. Check Expo in-app OTA update first when enabled
      if (!__DEV__ && Updates.isEnabled) {
        try {
          const result = await Updates.checkForUpdateAsync();
          if (mounted && result.isAvailable) {
            setSource('ota');
            setStatus('available');
            return;
          }
        } catch {
          // Continue to backend version check if OTA check fails
        }
      }

      // 2. Check backend version endpoint for newer release builds
      if (!__DEV__) {
        try {
          await ensureSslPinning(getApiBaseUrl());
          const resp = await fetch(`${getApiBaseUrl()}/app/version`, {
            headers: { Accept: 'application/json' },
          });
          if (!resp.ok) return;
          const json = (await resp.json()) as {
            success?: boolean;
            data?: { latest_version?: string; release_notes?: string };
          };
          const serverVersion = json?.data?.latest_version;
          if (mounted && serverVersion && isNewerVersion(CURRENT_VERSION, serverVersion)) {
            setLatestVersion(serverVersion);
            if (json.data?.release_notes) {
              setReleaseNotes(json.data.release_notes);
            }
            setSource('release');
            setStatus('available');
          }
        } catch {
          // Silently ignore version checks when offline
        }
      }
    }

    checkUpdates().catch(() => {});

    return () => {
      mounted = false;
    };
  }, [initialAvailable]);

  const handleUpdateNow = useCallback(async () => {
    if (status === 'downloading') {
      return;
    }

    setErrorMessage(null);
    setStatus('downloading');

    try {
      if (source === 'ota' && Updates.isEnabled) {
        await Updates.fetchUpdateAsync();
        setStatus('ready');
        await Updates.reloadAsync();
        return;
      }

      // If no OTA channel is active yet, attempt OTA check/fetch or inform user cleanly in-app
      if (Updates.isEnabled) {
        const check = await Updates.checkForUpdateAsync();
        if (check.isAvailable) {
          await Updates.fetchUpdateAsync();
          setStatus('ready');
          await Updates.reloadAsync();
          return;
        }
      }

      setStatus('ready');
    } catch {
      setErrorMessage('Could not download the update right now. Please try again.');
      setStatus('error');
    }
  }, [source, status]);

  const visible = status !== 'idle' && !dismissed;

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (status !== 'downloading') {
          setDismissed(true);
        }
      }}
    >
      <View style={styles.backdrop}>
        <View
          accessibilityRole="alert"
          style={[
            styles.dialog,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <View style={styles.headerRow}>
            <View style={[styles.iconCircle, { backgroundColor: colors.brandTint }]}>
              <DownloadCloud size={22} color={colors.brandPrimary} />
            </View>
            <View style={styles.titleBlock}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                New Update Available
              </Text>
              <Text style={[styles.versionMeta, { color: colors.brandAccent }]}>
                {latestVersion
                  ? `v${CURRENT_VERSION} -> v${latestVersion}`
                  : 'In-app update ready'}
              </Text>
            </View>
            {status !== 'downloading' ? (
              <Pressable
                onPress={() => setDismissed(true)}
                accessibilityRole="button"
                accessibilityLabel="Dismiss update notice"
                style={styles.closeBtn}
              >
                <X size={20} color={colors.textSecondary} />
              </Pressable>
            ) : null}
          </View>

          <Text style={[styles.body, { color: colors.textSecondary }]}>
            {status === 'downloading'
              ? 'Downloading the latest iKarga update inside the app...'
              : status === 'ready'
                ? 'Update is ready. Restart iKarga or install the latest package to apply.'
                : releaseNotes}
          </Text>

          {errorMessage ? (
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>
              {errorMessage}
            </Text>
          ) : null}

          <View style={styles.actions}>
            {status !== 'downloading' ? (
              <Pressable
                onPress={() => setDismissed(true)}
                accessibilityRole="button"
                style={[
                  styles.secondaryButton,
                  { borderColor: colors.borderSubtle, backgroundColor: colors.bgCanvas },
                ]}
              >
                <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>
                  Later
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={handleUpdateNow}
              disabled={status === 'downloading'}
              accessibilityRole="button"
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.brandPrimary,
                  opacity: status === 'downloading' ? 0.7 : 1,
                },
              ]}
            >
              {status === 'downloading' ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <RefreshCw size={16} color="#FFFFFF" />
              )}
              <Text style={styles.primaryButtonText}>
                {status === 'downloading'
                  ? 'Updating...'
                  : status === 'error'
                    ? 'Retry Update'
                    : 'Update Now'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 10, 71, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  versionMeta: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginTop: 14,
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1.3,
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
