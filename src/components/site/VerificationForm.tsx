'use client';

import { useCallback, useEffect, useState } from 'react';
import { BadgeCheck, Search, ShieldAlert } from 'lucide-react';
import { fetchCertificate } from '@/lib/queries';
import { Button, Field, Input } from '@/components/ui';
import { CertificateView } from './CertificateView';
import type { StudentCertificate } from '@/lib/types';

type Result =
  | { state: 'idle' | 'missing' | 'failed' }
  | { state: 'found'; data: StudentCertificate };

export function VerificationForm() {
  const [regNo, setRegNo] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>({ state: 'idle' });

  const verify = useCallback(async (value: string) => {
    if (!value.trim()) return;
    setBusy(true);
    setResult({ state: 'idle' });
    try {
      const data = await fetchCertificate(value);
      setResult(data ? { state: 'found', data } : { state: 'missing' });
    } catch {
      setResult({ state: 'failed' });
    } finally {
      setBusy(false);
    }
  }, []);

  // The QR code on a certificate opens this page with the number filled in.
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get('reg');
    if (fromLink) {
      setRegNo(fromLink);
      void verify(fromLink);
    }
  }, [verify]);

  return (
    <div className="surface p-7 sm:p-9">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void verify(regNo);
        }}
        className="space-y-5">
        <Field
          label="Enter Registration No"
          required
          hint="The registration number is printed on your certificate as Student ID."
        >
          <Input
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
            placeholder="e.g. A20260000001"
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

      {result.state === 'failed' && (
        <p role="alert" className="mt-7 text-sm font-medium text-rose-600">
          We could not check this number just now. Please check your internet connection and try again.
        </p>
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
