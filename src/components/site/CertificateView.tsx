'use client';

import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui';
import { LOGO_DATA_URL } from '@/content/logo-data';
import type { StudentCertificate } from '@/lib/types';

const WIDTH = 842; // A4 landscape, in points
const HEIGHT = 595;
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Arial, Helvetica, sans-serif';

function dateOnly(ms: number) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(ms));
}

/** Shrinks long names so they stay inside the border. */
function fit(text: string, size: number, maxWidth: number) {
  return Math.min(size, maxWidth / (text.length * 0.56));
}

/** Certificate preview. The PDF is made from this same drawing, so the two always match. */
export function CertificateView({ certificate }: { certificate: StudentCertificate }) {
  const svg = useRef<SVGSVGElement>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const regNo = certificate.registrationNo || certificate.id;

  async function download() {
    if (!svg.current) return;
    setBusy(true);
    setFailed(false);
    try {
      const source = new XMLSerializer().serializeToString(svg.current);
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('Could not draw the certificate'));
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
      });

      const canvas = document.createElement('canvas');
      canvas.width = WIDTH * 3;
      canvas.height = HEIGHT * 3;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      pdf.addImage(
        canvas.toDataURL('image/jpeg', 0.95),
        'JPEG',
        0,
        0,
        pdf.internal.pageSize.getWidth(),
        pdf.internal.pageSize.getHeight(),
      );
      pdf.save(`certificate-${regNo}.pdf`);
    } catch (err) {
      console.error(err);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const details: [string, string][] = [
    ['Registration No', regNo],
    ['Grade', certificate.grade || '-'],
    ['Issued on', dateOnly(certificate.issuedOn)],
  ];

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
        <svg
          ref={svg}
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label={`Certificate ${regNo} for ${certificate.studentName}`}
          className="block h-auto w-full"
        >
          <defs>
            <linearGradient id="cert-seal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffa0a4" />
              <stop offset="0.5" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ed1b24" />
            </linearGradient>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="#ffffff" />
          <rect x="18" y="18" width="806" height="559" fill="none" stroke="#b0151b" strokeWidth="6" />
          <rect x="30" y="30" width="782" height="535" fill="none" stroke="#1e1e1e" strokeWidth="1.5" />

          <image href={LOGO_DATA_URL} x="52" y="48" width="99" height="100" />

          <g textAnchor="middle">
            <text x="421" y="88" fontFamily={SANS} fontSize="26" fontWeight="700" fill="#1e1e1e">
              CADD SOFTWARE
            </text>
            <text x="421" y="108" fontFamily={SANS} fontSize="11" fill="#5c5c5c">
              Training Services Private Limited
            </text>
            <text x="421" y="170" fontFamily={SERIF} fontSize="38" fontWeight="700" fill="#b0151b">
              International Certificate
            </text>
            <text x="421" y="214" fontFamily={SERIF} fontSize="15" fill="#484848">
              This is to certify that
            </text>
            <text
              x="421"
              y="264"
              fontFamily={SERIF}
              fontSize={fit(certificate.studentName, 40, 620)}
              fontWeight="700"
              fill="#141414"
            >
              {certificate.studentName}
            </text>
            <line x1="211" y1="280" x2="631" y2="280" stroke="#1e1e1e" strokeWidth="1.5" />
            <text x="421" y="314" fontFamily={SERIF} fontSize="15" fill="#484848">
              has successfully completed the course
            </text>
            <text
              x="421"
              y="352"
              fontFamily={SERIF}
              fontSize={fit(certificate.courseName, 25, 680)}
              fontWeight="700"
              fill="#1e1e1e"
            >
              {certificate.courseName}
            </text>
            {certificate.programName && (
              <text x="421" y="378" fontFamily={SANS} fontSize="13" fill="#5c5c5c">
                {`Program: ${certificate.programName}`}
              </text>
            )}
          </g>

          {details.map(([label, value], i) => (
            <g key={label}>
              <text x={80 + i * 175} y="470" fontFamily={SANS} fontSize="11" fill="#6f6f6f">
                {label}
              </text>
              <text
                x={80 + i * 175}
                y="492"
                fontFamily={SANS}
                fontSize="15"
                fontWeight="700"
                fill="#141414"
              >
                {value}
              </text>
            </g>
          ))}

          <circle cx="708" cy="470" r="52" fill="url(#cert-seal)" stroke="#b0151b" strokeWidth="2" />
          <circle cx="708" cy="470" r="43" fill="none" stroke="#ffffff" strokeWidth="1.5" />
          <path
            d="M688 470 l14 14 l27 -29"
            fill="none"
            stroke="#1e1e1e"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="708" y="541" textAnchor="middle" fontFamily={SANS} fontSize="10" fill="#5c5c5c">
            {certificate.valid ? 'Verified online' : 'Not valid'}
          </text>

          {certificate.demo && (
            <text x="80" y="541" fontFamily={SANS} fontSize="10" fill="#b0151b">
              Sample certificate for demonstration only
            </text>
          )}
        </svg>
      </div>

      <Button type="button" onClick={download} loading={busy} size="lg" className="mt-5 w-full">
        {!busy && <Download size={16} />}
        Download certificate (PDF)
      </Button>
      {failed && (
        <p role="alert" className="mt-3 text-center text-[13.5px] text-red-600">
          The PDF could not be created. Please try again, or use a different browser.
        </p>
      )}
    </div>
  );
}
