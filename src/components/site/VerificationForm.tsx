'use client';

import { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { BadgeCheck, Search, ShieldAlert } from 'lucide-react';
import { db } from '@/lib/firebase';
import { Button, Field, Input } from '@/components/ui';
import { CertificateView } from './CertificateView';
import type { StudentCertificate } from '@/lib/types';

type Result = { state: 'idle' } | { state: 'found'; data: StudentCertificate } | { state: 'missing' };

export function VerificationForm() {
  const [regNo, setRegNo] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>({ state: 'idle' });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    // "/" separates paths in Firestore, so numbers are stored with dashes.
    const key = regNo.trim().toUpperCase().replace(/[\s/]+/g, '-');
    if (!key) return;

    setBusy(true);
    setResult({ state: 'idle' });
    try {
      const snap = await getDoc(doc(db, 'certificates', key));
      if (snap.exists()) {
        setResult({
          state: 'found',
          data: { id: snap.id, ...(snap.data() as Omit<StudentCertificate, 'id'>) },
        });
      } else {
        setResult({ state: 'missing' });
      }
    } catch {
      setResult({ state: 'missing' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface p-7 sm:p-9">
      <form onSubmit={onSubmit} className="space-y-5">
        <Field
          label="Enter Registration No"
          required
          hint="The registration number is printed on your certificate, next to the hologram."
        >
          <Input
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
            placeholder="e.g. CSTS-2026-0001"
            className="uppercase"
            required
          />
        </Field>
        <Button type="submit" loading={busy} size="lg" className="w-full">
          {!busy && <Search size={16} />}
          Verify Certificate
        </Button>
      </form>

      {result.state === 'found' && (
        <div className="mt-7 space-y-5 animate-fade-up">
          {result.data.valid ? (
            <div
              role="status"
              className="flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
            >
              <BadgeCheck size={26} className="shrink-0 text-emerald-600" />
              <div>
                <h3 className="font-display text-lg font-bold">Yes, this certificate is verified</h3>
                <p className="mt-1 text-[14px] leading-relaxed">
                  {result.data.registrationNo || result.data.id} was issued to{' '}
                  <strong>{result.data.studentName}</strong> for {result.data.courseName}.
                </p>
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900"
            >
              <ShieldAlert size={26} className="shrink-0 text-red-600" />
              <div>
                <h3 className="font-display text-lg font-bold">This certificate is not valid</h3>
                <p className="mt-1 text-[14px] leading-relaxed">
                  We have a record for this number, but the certificate has been withdrawn.
                </p>
              </div>
            </div>
          )}
          {result.data.valid && <CertificateView certificate={result.data} />}
        </div>
      )}

      {result.state === 'missing' && (
        <div className="mt-7 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-6 animate-fade-up dark:border-amber-900 dark:bg-amber-950/40">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
          <div>
            <h3 className="font-display text-base font-bold text-amber-900 dark:text-amber-200">
              No record found
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-amber-800 dark:text-amber-300">
              We could not find a certificate for that registration number. Please re-check the
              number exactly as printed, or call us on +91-9612909791 / +91-9383040112.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
