'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { OPEN_LEGAL_PDF_EVENT } from '../lib/legal-consent';
import { LEGAL_DOCUMENTS, type LegalDocId } from '../lib/legal-documents';
import { generateLegalPdfDocument } from '../lib/legal-pdf-generator';
import type { GeneratedPdfDocument } from '../lib/pdf-report-generator';

const PdfSlickReportModal = dynamic(() => import('./PdfSlickReportModal'), {
  ssr: false,
});

interface ActiveLegalPdfState {
  docId: LegalDocId;
  doc: GeneratedPdfDocument;
  openSeq: number;
}

export default function LegalPdfViewerHost() {
  const [active, setActive] = useState<ActiveLegalPdfState | null>(null);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const custom = e as CustomEvent<{ docId?: LegalDocId }>;
      const docId = custom.detail?.docId;
      if (!docId || !LEGAL_DOCUMENTS[docId]) return;

      const generated = generateLegalPdfDocument(docId);
      setActive((prev) => ({
        docId,
        doc: generated,
        openSeq: (prev?.openSeq ?? 0) + 1,
      }));
    };

    window.addEventListener(OPEN_LEGAL_PDF_EVENT, handleOpen);
    return () => {
      window.removeEventListener(OPEN_LEGAL_PDF_EVENT, handleOpen);
    };
  }, []);

  if (!active) return null;

  return (
    <PdfSlickReportModal
      key={`${active.docId}-${active.openSeq}`}
      pdfBuffer={active.doc.pdfBuffer}
      blobUrl={active.doc.blobUrl}
      filename={active.doc.filename}
      title={active.doc.title}
      mode="modal"
      onClose={() => setActive(null)}
    />
  );
}
