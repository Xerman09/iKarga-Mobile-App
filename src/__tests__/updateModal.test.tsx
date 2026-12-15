import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OtaUpdateBanner } from '../components/OtaUpdateBanner';
import { ThemeProvider } from '../theme/ThemeContext';
import { isNewerVersion } from '../utils/semver';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('In-App Update Pop-Up Modal & SemVer Comparison', () => {
  it('detects newer semantic versions accurately', () => {
    expect(isNewerVersion('1.0.4', '1.0.5')).toBe(true);
    expect(isNewerVersion('1.0.4', '1.1.0')).toBe(true);
    expect(isNewerVersion('1.0.4', '2.0.0')).toBe(true);
    expect(isNewerVersion('1.0.4', '1.0.4')).toBe(false);
    expect(isNewerVersion('1.0.4', '1.0.3')).toBe(false);
  });

  it('displays pop-up modal when a new update is available and dismisses on Later', async () => {
    const { getByText, queryByText } = await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <ThemeProvider initialMode="light">
          <OtaUpdateBanner
            initialAvailable={{
              version: '1.1.0',
              releaseNotes: 'Faster nearby station map and improved OCR.',
              source: 'release',
            }}
          />
        </ThemeProvider>
      </SafeAreaProvider>
    );

    expect(getByText('New Update Available')).toBeTruthy();
    expect(getByText('Faster nearby station map and improved OCR.')).toBeTruthy();
    expect(getByText('Update Now')).toBeTruthy();

    await fireEvent.press(getByText('Later'));
    expect(queryByText('New Update Available')).toBeNull();
  });
});
