import * as pinning from 'react-native-ssl-public-key-pinning';
import {
  PIN_EXPIRATION_DATE,
  PINNED_DOMAIN,
  PINNED_ROOT_KEY_HASHES,
  buildPinningOptions,
  ensureSslPinning,
  resetSslPinningForTests,
} from '../services/sslPinning';

const mocked = pinning as unknown as {
  initializeSslPinning: jest.Mock;
  isSslPinningAvailable: jest.Mock;
  addSslPinningErrorListener: jest.Mock;
  __setAvailable: (value: boolean) => void;
};

const PROD = 'https://ikarga.usintellix.com/api/v1';

describe('TLS public key pinning (VULN-037)', () => {
  beforeEach(() => {
    resetSslPinningForTests();
    jest.clearAllMocks();
    mocked.__setAvailable(true);
  });

  afterAll(() => mocked.__setAvailable(false));

  it('pins only the Let\'s Encrypt root keys, never a leaf or intermediate', () => {
    const options = buildPinningOptions(PROD, undefined);
    expect(options).not.toBeNull();
    const domain = options![PINNED_DOMAIN];
    expect(domain.includeSubdomains).toBe(true);
    expect(domain.expirationDate).toBe(PIN_EXPIRATION_DATE);
    expect(domain.publicKeyHashes).toEqual([...PINNED_ROOT_KEY_HASHES]);
    // Leaf (www.ikarga.usintellix.com) and Let's Encrypt YR2 intermediate keys.
    expect(domain.publicKeyHashes).not.toContain('6x4R1xxEZ/5lEMs1ZYLi1mOQkJjKQivVVjRuVJWvA3I=');
    expect(domain.publicKeyHashes).not.toContain('nWN7PSep5XDQdge5zK24CnCRXHr3KvzhKEGxsdqCX9E=');
    // iOS (TrustKit) requires at least two pins.
    expect(domain.publicKeyHashes.length).toBeGreaterThanOrEqual(2);
  });

  it('skips pinning for local development, other hosts and the off switch', () => {
    expect(buildPinningOptions('http://10.0.2.2:8000/api/v1', undefined)).toBeNull();
    expect(buildPinningOptions('https://staging.example.com/api/v1', undefined)).toBeNull();
    expect(buildPinningOptions('https://evil-ikarga.usintellix.com.example/api', undefined)).toBeNull();
    expect(buildPinningOptions('not a url', undefined)).toBeNull();
    expect(buildPinningOptions(PROD, 'off')).toBeNull();
    expect(buildPinningOptions('https://www.ikarga.usintellix.com/api/v1', undefined)).not.toBeNull();
  });

  it('initializes pinning once before requests when the native module is present', async () => {
    await ensureSslPinning(PROD);
    await ensureSslPinning(PROD);
    expect(mocked.initializeSslPinning).toHaveBeenCalledTimes(1);
    expect(mocked.initializeSslPinning.mock.calls[0][0][PINNED_DOMAIN].publicKeyHashes).toHaveLength(3);
    expect(mocked.addSslPinningErrorListener).toHaveBeenCalledTimes(1);
  });

  it('fails open when the native module is missing (Expo Go)', async () => {
    mocked.__setAvailable(false);
    await expect(ensureSslPinning(PROD)).resolves.toBeUndefined();
    expect(mocked.initializeSslPinning).not.toHaveBeenCalled();
  });

  it('does not block requests when initialization throws', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    mocked.initializeSslPinning.mockRejectedValueOnce(new Error('native failure'));
    await expect(ensureSslPinning(PROD)).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
