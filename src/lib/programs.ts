import 'server-only';
import type { Program } from '@/lib/types';

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

function decode(value: FirestoreValue): unknown {
  if (value.arrayValue) return (value.arrayValue.values ?? []).map(decode);
  if (value.mapValue) return decodeFields(value.mapValue.fields);
  if (value.integerValue !== undefined) return Number(value.integerValue);
  return value.stringValue ?? value.doubleValue ?? value.booleanValue ?? value.timestampValue ?? null;
}

function decodeFields(fields: Record<string, FirestoreValue> = {}): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
}

/**
 * Every program, straight from Firestore, for server-rendered pages. Programs
 * are public-read, so this needs no credentials. Admin edits show within about
 * a minute. A failed read throws, which keeps the last good page online.
 */
export async function fetchPrograms(): Promise<Program[]> {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) return [];

  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/programs?pageSize=300`,
    { next: { revalidate: 60 } },
  );
  if (!res.ok) throw new Error(`Could not load programs from Firestore (${res.status})`);

  const data = (await res.json()) as {
    documents?: { fields?: Record<string, FirestoreValue> }[];
  };
  return (data.documents ?? [])
    .map((d) => decodeFields(d.fields) as unknown as Program)
    .sort((a, b) => a.order - b.order);
}
