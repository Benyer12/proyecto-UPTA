'use client';

import { LEGAL_DOCS_VERSION, type LegalDocId } from './legal-documents';

export const COOKIE_CONSENT_STORAGE_KEY = 'universo-cookie-consent';
export const COOKIE_CONSENT_COOKIE_NAME = 'universo_cookie_consent';
export const LEGAL_REGISTRATION_CONSENT_KEY = 'universo-legal-registration-consent';

export const OPEN_LEGAL_PDF_EVENT = 'universo-open-legal-pdf';
export const OPEN_COOKIE_PREFS_EVENT = 'universo-open-cookie-preferences';
export const COOKIE_CONSENT_UPDATED_EVENT = 'universo-cookie-consent-updated';

export type CookieConsentChoice = 'all' | 'essential';

export interface CookieConsentRecord {
  choice: CookieConsentChoice;
  version: string;
  acceptedAt: string;
}

export interface RegistrationLegalConsentRecord {
  accepted: boolean;
  version: string;
  acceptedAt: string;
  documents: LegalDocId[];
}

export function getCookieConsent(): CookieConsentRecord | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CookieConsentRecord>;
      if (parsed.choice === 'all' || parsed.choice === 'essential') {
        return {
          choice: parsed.choice,
          version: parsed.version || LEGAL_DOCS_VERSION,
          acceptedAt: parsed.acceptedAt || new Date().toISOString(),
        };
      }
    }
  } catch {}

  try {
    const cookieMatch = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${COOKIE_CONSENT_COOKIE_NAME}=`));
    if (cookieMatch) {
      const val = cookieMatch.split('=')[1];
      if (val === 'all' || val === 'essential') {
        return {
          choice: val,
          version: LEGAL_DOCS_VERSION,
          acceptedAt: new Date().toISOString(),
        };
      }
    }
  } catch {}

  return null;
}

export function saveCookieConsent(choice: CookieConsentChoice): CookieConsentRecord {
  const record: CookieConsentRecord = {
    choice,
    version: LEGAL_DOCS_VERSION,
    acceptedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {}

    try {
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=${choice}; path=/; max-age=31536000; SameSite=Lax${secure}`;
    } catch {}

    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_UPDATED_EVENT, { detail: record }),
    );
  }

  return record;
}

export function recordRegistrationLegalConsent(): RegistrationLegalConsentRecord {
  const record: RegistrationLegalConsentRecord = {
    accepted: true,
    version: LEGAL_DOCS_VERSION,
    acceptedAt: new Date().toISOString(),
    documents: ['cookies', 'uso', 'terminos', 'privacidad'],
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LEGAL_REGISTRATION_CONSENT_KEY, JSON.stringify(record));
    } catch {}
  }

  return record;
}

export function openLegalPdf(docId: LegalDocId) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(OPEN_LEGAL_PDF_EVENT, { detail: { docId } }),
  );
}

export function openCookiePreferences() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_PREFS_EVENT));
}
