import React from 'react';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LegalDocumentsSection } from '../components/LegalDocumentsSection';
import { LEGAL_DOCUMENTS } from '../data/legalDocuments';
import { ThemeProvider } from '../theme/ThemeContext';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('Phase 7 RA 10173 Legal Policies & Mobile E2E Readiness', () => {
  it('provides all four mandatory legal documents including DPO contact', () => {
    const ids = LEGAL_DOCUMENTS.map((d) => d.id);
    expect(ids).toEqual(['privacy', 'terms', 'refund', 'cookies']);

    const privacy = LEGAL_DOCUMENTS.find((d) => d.id === 'privacy');
    const bodyText = privacy?.sections.map((s) => s.body).join(' ') ?? '';
    expect(bodyText).toContain('dpo@ikarga.ph');
    expect(bodyText).toContain('RA 10173');
  });

  it('renders LegalDocumentsSection in Light mode without errors', async () => {
    const { getByText } = await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <ThemeProvider initialMode="light">
          <LegalDocumentsSection />
        </ThemeProvider>
      </SafeAreaProvider>
    );

    expect(getByText('Legal & RA 10173 Privacy')).toBeTruthy();
    expect(getByText('Privacy Policy (RA 10173)')).toBeTruthy();
    expect(getByText('Terms of Service')).toBeTruthy();
    expect(getByText('Refund Policy')).toBeTruthy();
    expect(getByText('Cookie & Storage Policy')).toBeTruthy();
  });

  it('renders LegalDocumentsSection in Dark mode without errors', async () => {
    const { getByText } = await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <ThemeProvider initialMode="dark">
          <LegalDocumentsSection />
        </ThemeProvider>
      </SafeAreaProvider>
    );

    expect(getByText('Legal & RA 10173 Privacy')).toBeTruthy();
    expect(getByText('Privacy Policy (RA 10173)')).toBeTruthy();
  });
});
