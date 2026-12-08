'use client';

export const SUPADEMO_ID = 'cmxet3eto0m71qmz83i38ag0n';
export const SUPADEMO_EMBED_URL = `https://app.supademo.com/embed/${SUPADEMO_ID}`;
export const SUPADEMO_DIRECT_URL = `https://app.supademo.com/demo/${SUPADEMO_ID}?utm_source=link`;
export const OPEN_TUTORIAL_MODAL_EVENT = 'universo-open-tutorial-modal';

export function openInteractiveTutorial(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_TUTORIAL_MODAL_EVENT));
}
