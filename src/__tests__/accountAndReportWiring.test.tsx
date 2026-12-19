import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProfileSettingsScreen } from '../screens/ProfileSettingsScreen';
import { apiClient, buildPriceReportBody } from '../services/apiClient';
import { ThemeProvider } from '../theme/ThemeContext';
import { UserProfile } from '../types/api';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

const user = {
  id: 1,
  name: 'Test Driver',
  email: 'driver@example.test',
  timezone: 'Asia/Manila',
  currency: 'PHP',
  default_fuel_type: 'diesel',
  reward_points: 0,
} as unknown as UserProfile;

function renderProfile(props: {
  onLogout: jest.Mock;
  onDeleteAccount?: jest.Mock;
}) {
  return render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <ThemeProvider initialMode="light">
        <ProfileSettingsScreen
          user={user}
          onSavePreferences={jest.fn()}
          onLogout={props.onLogout}
          onDeleteAccount={props.onDeleteAccount}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

async function confirmErasure(screen: Awaited<ReturnType<typeof renderProfile>>) {
  await fireEvent.press(screen.getByLabelText('Delete My Account and Data'));
  await fireEvent.changeText(screen.getByPlaceholderText('Type DELETE'), 'DELETE');
  await fireEvent.changeText(screen.getByPlaceholderText('Current password'), 'DriverPass123');
  await fireEvent.press(screen.getByText('Erase Data'));
}

describe('Delete My Account wiring', () => {
  it('calls onDeleteAccount, never plain logout', async () => {
    const onLogout = jest.fn().mockResolvedValue(undefined);
    const onDeleteAccount = jest.fn().mockResolvedValue(undefined);
    const screen = await renderProfile({ onLogout, onDeleteAccount });

    await confirmErasure(screen);

    await waitFor(() => expect(onDeleteAccount).toHaveBeenCalledWith('DriverPass123'));
    expect(onLogout).not.toHaveBeenCalled();
  });

  it('shows an error inside the modal and does not log out when erasure fails', async () => {
    const onLogout = jest.fn().mockResolvedValue(undefined);
    const onDeleteAccount = jest.fn().mockRejectedValue(new Error('Server unavailable.'));
    const screen = await renderProfile({ onLogout, onDeleteAccount });

    await confirmErasure(screen);

    await waitFor(() => expect(screen.getByText('Server unavailable.')).toBeTruthy());
    expect(onLogout).not.toHaveBeenCalled();
  });

  it('refuses to fake an erasure when no delete handler is provided', async () => {
    const onLogout = jest.fn().mockResolvedValue(undefined);
    const screen = await renderProfile({ onLogout });

    await confirmErasure(screen);

    await waitFor(() =>
      expect(screen.getByText(/Account deletion is unavailable/)).toBeTruthy()
    );
    expect(onLogout).not.toHaveBeenCalled();
  });

  it('apiClient.deleteAccount sends DELETE /me with the DELETE confirmation', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { erased: true, message: 'ok' } }),
    });
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    try {
      await apiClient.deleteAccount('token-123', 'DriverPass123');
    } finally {
      globalThis.fetch = originalFetch;
    }

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/me$/);
    expect(init.method).toBe('DELETE');
    expect(init.headers.Authorization).toBe('Bearer token-123');
    expect(JSON.parse(init.body)).toEqual({ confirmation: 'DELETE', password: 'DriverPass123' });
  });
});

describe('Price report request body', () => {
  const base = {
    station_id: 7,
    idempotency_key: 'key-1',
    submitted_at_iso: '2026-12-19T00:00:00.000Z',
  };

  it('uploads photo reports as multipart with the image file', () => {
    const body = buildPriceReportBody({
      ...base,
      mode: 'photo',
      image_uri: 'file:///board.jpg',
      image_mime_type: 'image/jpeg',
    });
    expect(body).toBeInstanceOf(FormData);
  });

  it('sends manual and confirm reports as JSON', () => {
    expect(
      buildPriceReportBody({ ...base, mode: 'confirm', fuel_type: 'diesel', reported_price: 56.4 })
    ).toEqual({ mode: 'confirm', fuel_type: 'diesel', reported_price: 56.4 });
  });
});
