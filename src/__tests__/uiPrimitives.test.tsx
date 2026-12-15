import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../theme/ThemeContext';
import {
  EmptyState,
  ErrorRetry,
  OfflineBanner,
  SafeScreen,
  SearchablePicker,
  SkeletonCard,
} from '../components/ui';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

async function renderWithProviders(ui: React.ReactElement) {
  return render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <ThemeProvider initialMode="light">{ui}</ThemeProvider>
    </SafeAreaProvider>
  );
}

describe('Mobile UI Primitives', () => {
  it('renders SafeScreen and SkeletonCard', async () => {
    const { getByText, getByLabelText } = await renderWithProviders(
      <SafeScreen>
        <Text>Fuel Map</Text>
        <SkeletonCard lines={3} />
      </SafeScreen>
    );

    expect(getByText('Fuel Map')).toBeTruthy();
    expect(getByLabelText('Loading content')).toBeTruthy();
  });

  it('triggers EmptyState CTA callback', async () => {
    const onCtaPress = jest.fn();
    const { getByText } = await renderWithProviders(
      <EmptyState
        title="No stations found"
        description="Try widening your search radius."
        ctaLabel="Expand Radius"
        onCtaPress={onCtaPress}
      />
    );

    await fireEvent.press(getByText('Expand Radius'));
    expect(onCtaPress).toHaveBeenCalledTimes(1);
  });

  it('triggers ErrorRetry callback', async () => {
    const onRetry = jest.fn();
    const { getByText } = await renderWithProviders(
      <ErrorRetry message="Network request failed." onRetry={onRetry} />
    );

    await fireEvent.press(getByText('Try Again'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders OfflineBanner only when visible and handles retry', async () => {
    const onRetry = jest.fn();
    const hidden = await renderWithProviders(<OfflineBanner visible={false} onRetry={onRetry} />);
    expect(hidden.queryByText('You are offline. Showing cached station prices.')).toBeNull();

    const shown = await renderWithProviders(<OfflineBanner visible onRetry={onRetry} />);
    expect(shown.getByText('You are offline. Showing cached station prices.')).toBeTruthy();
    await fireEvent.press(shown.getByLabelText('Retry connection'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders SearchablePicker trigger with selected label', async () => {
    const onSelect = jest.fn();
    const { getByText } = await renderWithProviders(
      <SearchablePicker
        label="Fuel Grade"
        selectedValue="diesel"
        onSelect={onSelect}
        options={[
          { label: 'Diesel', value: 'diesel' },
          { label: 'Unleaded 91', value: 'unleaded_91' },
        ]}
      />
    );

    expect(getByText('Fuel Grade')).toBeTruthy();
    expect(getByText('Diesel')).toBeTruthy();
  });
});
