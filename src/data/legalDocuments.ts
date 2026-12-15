export interface LegalDocument {
  id: 'privacy' | 'terms' | 'refund' | 'cookies';
  title: string;
  effectiveDate: string;
  sections: { heading: string; body: string }[];
}

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    id: 'privacy',
    title: 'Privacy Policy (RA 10173)',
    effectiveDate: 'December 15, 2026',
    sections: [
      {
        heading: '1. Data Collection & Purpose',
        body: 'iKarga (Powered by USIntellix) collects only your account details, optional foreground GPS location for nearby station lookup, refuel logs, and EXIF-stripped price board photos.',
      },
      {
        heading: '2. RA 10173 Rights & Erasure',
        body: 'Under the Philippine Data Privacy Act of 2012 (RA 10173), you may access, rectify, or permanently anonymize and delete your account and PII directly from Profile Settings.',
      },
      {
        heading: '3. Data Protection Officer (DPO)',
        body: 'Contact our DPO at dpo@ikarga.ph for any privacy inquiry, data access request, or NPC compliance concern.',
      },
    ],
  },
  {
    id: 'terms',
    title: 'Terms of Service',
    effectiveDate: 'December 15, 2026',
    sections: [
      {
        heading: '1. Fuel Price Intelligence',
        body: 'Displayed prices include Tier 1 partner-verified rates, Tier 2 crowdsourced/OCR submissions, Tier 3 Google Places data, and Tier 4 DOE baselines. Forecourt pump prices prevail at point of sale.',
      },
      {
        heading: '2. Responsible Reporting',
        body: 'Submitting fabricated prices or abusive imagery may result in account suspension and revocation of reward points.',
      },
    ],
  },
  {
    id: 'refund',
    title: 'Refund Policy',
    effectiveDate: 'December 15, 2026',
    sections: [
      {
        heading: '1. Free Driver App',
        body: 'The iKarga Driver Mobile App is free to use. B2B Fleet and Station Partner plans follow our 14-day refund eligibility window via billing@ikarga.ph.',
      },
    ],
  },
  {
    id: 'cookies',
    title: 'Cookie & Storage Policy',
    effectiveDate: 'December 15, 2026',
    sections: [
      {
        heading: '1. Secure Local Storage',
        body: 'Auth tokens are stored exclusively in hardware-backed Expo SecureStore. Cached nearby stations and offline refuel queues remain on-device to enable offline resilience.',
      },
    ],
  },
];
