'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit as fbLimit,
  onSnapshot,
  orderBy,
  query,
  where,
  type QueryConstraint,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Query,
  type QuerySnapshot,
  type FirestoreError,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import type {
  CertificateTemplate,
  Course,
  Enrollment,
  Lesson,
  Payment,
  PaymentSettings,
  Program,
  StudentCertificate,
  UserProfile,
} from '@/lib/types';


/**
 * onSnapshot with an error handler, so a rejected listener (signed out,
 * not an admin, rules not yet published) logs quietly instead of throwing
 * an uncaught error.
 */
function listen(ref: Query<DocumentData>, next: (snap: QuerySnapshot<DocumentData>) => void): () => void;
function listen(ref: DocumentReference<DocumentData>, next: (snap: DocumentSnapshot<DocumentData>) => void): () => void;
function listen(ref: Query<DocumentData> | DocumentReference<DocumentData>, next: (snap: never) => void) {
  const onError = (err: FirestoreError) => {
    if (err.code !== 'permission-denied') console.warn('Firestore listener:', err.code);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (onSnapshot as any)(ref, next, onError) as () => void;
}

/** Firestore Timestamp | number | undefined -> epoch millis */
export function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  const ts = value as { toMillis?: () => number; seconds?: number };
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  return 0;
}

function mapDoc<T>(id: string, data: DocumentData): T {
  return {
    id,
    ...data,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  } as T;
}

/* ------------------------------------------------------------------ Courses */

/** Newest first. Sorted here so the published filter needs no composite index. */
function toCourses(snap: QuerySnapshot<DocumentData>): Course[] {
  return snap.docs
    .map((d) => mapDoc<Course>(d.id, d.data()))
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export async function fetchPublishedCourses(): Promise<Course[]> {
  const snap = await getDocs(query(collection(db, 'courses'), where('published', '==', true)));
  return toCourses(snap);
}

export function watchCourses(
  cb: (courses: Course[]) => void,
  opts: { publishedOnly?: boolean } = {},
) {
  if (!isFirebaseConfigured) {
    cb([]);
    return () => undefined;
  }
  const constraints: QueryConstraint[] = [];
  if (opts.publishedOnly) constraints.push(where('published', '==', true));

  return listen(query(collection(db, 'courses'), ...constraints), (snap) => {
    cb(toCourses(snap));
  });
}

export async function fetchCourseBySlug(slug: string): Promise<Course | null> {
  if (!isFirebaseConfigured) return null;
  // The rules only let visitors query published courses, so the filter must say so.
  const snap = await getDocs(
    query(
      collection(db, 'courses'),
      where('slug', '==', slug),
      where('published', '==', true),
      fbLimit(1),
    ),
  );
  const d = snap.docs[0];
  return d ? mapDoc<Course>(d.id, d.data()) : null;
}

export async function fetchCourseById(id: string): Promise<Course | null> {
  if (!isFirebaseConfigured) return null;
  const snap = await getDoc(doc(db, 'courses', id));
  return snap.exists() ? mapDoc<Course>(snap.id, snap.data()) : null;
}

/* ----------------------------------------------------------------- Programs */

export function watchPrograms(cb: (programs: Program[]) => void) {
  if (!isFirebaseConfigured) {
    cb([]);
    return () => undefined;
  }
  return listen(query(collection(db, 'programs'), orderBy('order', 'asc')), (snap) =>
    cb(snap.docs.map((d) => d.data() as Program)),
  );
}

/* ------------------------------------------------------------------ Lessons */

export function watchLessons(courseId: string, cb: (lessons: Lesson[]) => void) {
  if (!isFirebaseConfigured) {
    cb([]);
    return () => undefined;
  }
  return listen(
    query(collection(db, 'courses', courseId, 'lessons'), orderBy('order', 'asc')),
    (snap) => cb(snap.docs.map((d) => mapDoc<Lesson>(d.id, d.data()))),
  );
}

export async function fetchLessons(courseId: string): Promise<Lesson[]> {
  if (!isFirebaseConfigured) return [];
  const snap = await getDocs(
    query(collection(db, 'courses', courseId, 'lessons'), orderBy('order', 'asc')),
  );
  return snap.docs.map((d) => mapDoc<Lesson>(d.id, d.data()));
}

/** Lessons anyone may watch without signing in. */
export async function fetchFreeLessons(courseId: string): Promise<Lesson[]> {
  if (!isFirebaseConfigured) return [];
  const snap = await getDocs(
    query(collection(db, 'courses', courseId, 'lessons'), where('isFreePreview', '==', true)),
  );
  return snap.docs
    .map((d) => mapDoc<Lesson>(d.id, d.data()))
    .sort((a, b) => a.order - b.order);
}

/* -------------------------------------------------------------- Enrollments */

export function watchMyEnrollments(userId: string, cb: (list: Enrollment[]) => void) {
  return listen(
    query(collection(db, 'enrollments'), where('userId', '==', userId)),
    (snap) =>
      cb(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          enrolledAt: toMillis(d.data().enrolledAt),
        })) as Enrollment[],
      ),
  );
}

export async function isEnrolled(userId: string, courseId: string) {
  const snap = await getDoc(doc(db, 'enrollments', `${userId}_${courseId}`));
  return snap.exists() && snap.data()?.active === true;
}

/* ----------------------------------------------------------------- Payments */

export function watchMyPayments(userId: string, cb: (list: Payment[]) => void) {
  return listen(
    query(collection(db, 'payments'), where('userId', '==', userId)),
    (snap) => {
      const list = snap.docs.map((d) => mapDoc<Payment>(d.id, d.data()));
      list.sort((a, b) => b.createdAt - a.createdAt);
      cb(list);
    },
  );
}

export function watchAllPayments(cb: (list: Payment[]) => void) {
  return listen(query(collection(db, 'payments'), orderBy('createdAt', 'desc')), (snap) =>
    cb(snap.docs.map((d) => mapDoc<Payment>(d.id, d.data()))),
  );
}

/* ----------------------------------------------------------------- Settings */

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  upiId: '',
  accountName: 'CADD Software Training Services Private Limited',
  qrImageUrl: '',
  instructions:
    'Scan the QR code with any UPI app, pay the exact course fee, then enter the 12-digit UTR / reference number and upload the payment screenshot below. Our team verifies payments within 24 working hours.',
  supportPhone: '+91-9612909791',
};

export function watchPaymentSettings(cb: (settings: PaymentSettings) => void) {
  if (!isFirebaseConfigured) {
    cb(DEFAULT_PAYMENT_SETTINGS);
    return () => undefined;
  }
  return listen(doc(db, 'settings', 'payment'), (snap) => {
    cb(
      snap.exists()
        ? { ...DEFAULT_PAYMENT_SETTINGS, ...(snap.data() as Partial<PaymentSettings>) }
        : DEFAULT_PAYMENT_SETTINGS,
    );
  });
}

export async function fetchPaymentSettings(): Promise<PaymentSettings> {
  if (!isFirebaseConfigured) return DEFAULT_PAYMENT_SETTINGS;
  const snap = await getDoc(doc(db, 'settings', 'payment'));
  return snap.exists()
    ? { ...DEFAULT_PAYMENT_SETTINGS, ...(snap.data() as Partial<PaymentSettings>) }
    : DEFAULT_PAYMENT_SETTINGS;
}

/* ------------------------------------------------------------- Certificates */

/** Registration numbers are document ids, and "/" separates paths in Firestore. */
export function certificateKey(registrationNo: string) {
  return registrationNo.trim().toUpperCase().replace(/[\s/]+/g, '-');
}

export async function fetchCertificate(registrationNo: string): Promise<StudentCertificate | null> {
  const snap = await getDoc(doc(db, 'certificates', certificateKey(registrationNo)));
  return snap.exists() ? ({ ...snap.data(), id: snap.id } as StudentCertificate) : null;
}

/** Admin only: visitors may open a certificate by its number, never list them. */
export function watchCertificates(cb: (list: StudentCertificate[]) => void) {
  return listen(collection(db, 'certificates'), (snap) => {
    const list = snap.docs.map((d) => ({ ...d.data(), id: d.id })) as StudentCertificate[];
    cb(list.sort((a, b) => b.issuedOn - a.issuedOn));
  });
}

export function watchCertificateTemplates(cb: (list: CertificateTemplate[]) => void) {
  return listen(query(collection(db, 'certificateTemplates'), orderBy('order', 'asc')), (snap) =>
    cb(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as CertificateTemplate)),
  );
}

const designs = new Map<string, Promise<{ template: CertificateTemplate; image: string }>>();

/** A design with its full picture. Kept for the visit, since the picture is large. */
export function fetchCertificateDesign(id: string) {
  let design = designs.get(id);
  if (!design) {
    design = Promise.all([
      getDoc(doc(db, 'certificateTemplates', id)),
      getDoc(doc(db, 'certificateTemplates', id, 'files', 'background')),
    ]).then(([meta, file]) => {
      if (!meta.exists() || !file.exists()) throw new Error(`Certificate design "${id}" not found`);
      return {
        template: { ...meta.data(), id: meta.id } as CertificateTemplate,
        image: file.data().data as string,
      };
    });
    design.catch(() => designs.delete(id));
    designs.set(id, design);
  }
  return design;
}

/* -------------------------------------------------------------------- Users */

export function watchStudents(cb: (list: UserProfile[]) => void) {
  return listen(collection(db, 'users'), (snap) => {
    const list = snap.docs.map((d) => ({
      uid: d.id,
      ...d.data(),
      createdAt: toMillis(d.data().createdAt),
    })) as UserProfile[];
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    cb(list);
  });
}
