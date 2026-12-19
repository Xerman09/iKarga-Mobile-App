import appConfig from '../../app.json';

describe('Android backup hardening (VULN-040)', () => {
  it('disables Android auto backup so app data is not copied to cloud or adb backups', () => {
    expect(appConfig.expo.android.allowBackup).toBe(false);
  });
});
