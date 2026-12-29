'use client';

import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { Button, Spinner } from '@/components/ui';
import { CERTIFICATE_HEIGHT, CERTIFICATE_WIDTH, drawCertificate } from '@/lib/draw-certificate';
import { fetchCertificateDesign } from '@/lib/queries';
import type { StudentCertificate } from '@/lib/types';

const FALLBACK_DESIGN = 'computer';

/** Certificate preview. The PDF is made from this same drawing, so the two always match. */
export function CertificateView({ certificate }: { certificate: StudentCertificate }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [busy, setBusy] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const regNo = certificate.registrationNo || certificate.id;

  useEffect(() => {
    let current = true;
    fetchCertificateDesign(certificate.template || FALLBACK_DESIGN)
      .then((design) =>
        current && canvas.current
          ? drawCertificate(canvas.current, certificate, design, () => current)
          : undefined,
      )
      .then(() => current && setState('ready'))
      .catch(() => current && setState('failed'));
    return () => {
      current = false;
    };
  }, [certificate]);

  async function download() {
    if (!canvas.current) return;
    setBusy(true);
    setDownloadFailed(false);
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const height = (pageWidth * CERTIFICATE_HEIGHT) / CERTIFICATE_WIDTH;
      pdf.addImage(
        canvas.current.toDataURL('image/jpeg', 0.92),
        'JPEG',
        0,
        (pageHeight - height) / 2,
        pageWidth,
        height,
      );
      pdf.save(`CADD-Certificate-${regNo}.pdf`);
    } catch {
      setDownloadFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div
        className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700"
        style={{ aspectRatio: `${CERTIFICATE_WIDTH} / ${CERTIFICATE_HEIGHT}` }}
      >
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Certificate of ${certificate.studentName} for ${certificate.courseName}, registration number ${regNo}`}
          className="h-full w-full"
        />
        {state === 'loading' && (
          <div className="absolute inset-0 grid place-items-center">
            <Spinner className="h-7 w-7" />
          </div>
        )}
        {state === 'failed' && (
          <p role="alert" className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-slate-600">
            The certificate picture could not be loaded. Please refresh the page and try again.
          </p>
        )}
      </div>

      <Button onClick={download} loading={busy} disabled={state !== 'ready'} className="w-full sm:w-auto">
        {!busy && <Download size={16} />} Download certificate (PDF)
      </Button>
      {downloadFailed && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          The PDF could not be made. Please try again, or use a different browser.
        </p>
      )}
    </div>
  );
}
