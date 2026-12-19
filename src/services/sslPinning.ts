import {
  addSslPinningErrorListener,
  initializeSslPinning,
  isSslPinningAvailable,
  type PinningOptions,
} from 'react-native-ssl-public-key-pinning';

/**
 * TLS public key pinning for the iKarga API (VULN-037).
 *
 * The API certificate is issued by Let's Encrypt and renews about every
 * 90 days with a new key, so the leaf and the issuing intermediate are
 * NOT pinned. Only the Let's Encrypt (ISRG) root keys are pinned: any
 * certificate chain that does not lead to one of them is rejected.
 *
 * Pins are base64 SHA-256 hashes of each root's SubjectPublicKeyInfo.
 * Because the configuration lives in JS, it can be changed or switched
 * off with an OTA update; EXPO_PUBLIC_SSL_PINNING=off disables it at
 * build time, and PIN_EXPIRATION_DATE makes un-updated installs fail open
 * instead of locking users out.
 */
export const PINNED_ROOT_KEY_HASHES = [
  // ISRG Root YR (current Let's Encrypt root, cross-signed by ISRG Root X1)
  'fk6IOKit1ild5647BH06ujSIq5XbCgqlbYl6ANhhi88=',
  // ISRG Root X1
  'C5+lpZ7tcVwmwQIMcRtPbsQtWLABXhQzejna0wHFr8M=',
  // ISRG Root X2 (backup)
  'diGVwiVYbubAI3RW4hB9xU8e/CH2GnkuvVFZE8zmgzI=',
] as const;

export const PINNED_DOMAIN = 'ikarga.usintellix.com';
export const PIN_EXPIRATION_DATE = '2028-06-30';

/**
 * Builds the pinning configuration for the given API base URL. Returns
 * null when pinning must not apply: pinning switched off, a non-HTTPS URL
 * (local development) or a host other than the production API.
 */
export function buildPinningOptions(
  apiBaseUrl: string,
  flag: string | undefined = process.env.EXPO_PUBLIC_SSL_PINNING
): PinningOptions | null {
  if ((flag ?? '').trim().toLowerCase() === 'off') {
    return null;
  }

  let url: URL;
  try {
    url = new URL(apiBaseUrl);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  const isProductionHost = host === PINNED_DOMAIN || host.endsWith(`.${PINNED_DOMAIN}`);
  if (url.protocol !== 'https:' || !isProductionHost) {
    return null;
  }

  return {
    [PINNED_DOMAIN]: {
      includeSubdomains: true,
      publicKeyHashes: [...PINNED_ROOT_KEY_HASHES],
      expirationDate: PIN_EXPIRATION_DATE,
    },
  };
}

let pinningReady: Promise<void> | null = null;

/**
 * Initializes pinning once. Every API call awaits this before its first
 * request, so no request to the production host leaves unpinned. A
 * missing native module (Expo Go, Jest) or an initialization error leaves
 * pinning off rather than blocking the app.
 */
export function ensureSslPinning(apiBaseUrl: string): Promise<void> {
  if (pinningReady) {
    return pinningReady;
  }

  pinningReady = (async () => {
    const options = buildPinningOptions(apiBaseUrl);
    if (!options || !isSslPinningAvailable()) {
      return;
    }

    try {
      await initializeSslPinning(options);
      addSslPinningErrorListener(() => {
        console.warn('[sslPinning] Rejected a connection whose certificate chain did not match the pinned roots.');
      });
    } catch {
      console.warn('[sslPinning] Could not initialize certificate pinning.');
    }
  })();

  return pinningReady;
}

/** Test helper: forget the memoized initialization. */
export function resetSslPinningForTests(): void {
  pinningReady = null;
}
