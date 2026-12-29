'use client';

import { useCallback, useEffect, useState } from 'react';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { fetchLessonVideo, toMillis, watchLessons } from '@/lib/queries';
import type { Enrollment, Lesson, LessonVideo } from '@/lib/types';
import { useAuth } from '@/components/providers/AuthProvider';

/**
 * watched   finished once, stays open for good
 * open      can be watched now
 * tomorrow  the video before it was finished today, so this opens tomorrow
 * previous  the video before it is not finished yet
 * enroll    only for students of the course
 */
export type LessonState = 'watched' | 'open' | 'tomorrow' | 'previous' | 'enroll';

/** Calendar day in India. firestore.rules counts days the same way. */
const indianDay = (ms: number) => Math.floor((ms + 330 * 60_000) / 86_400_000);

/**
 * The videos of a course and which of them this visitor may watch. The rules
 * check the same thing on the server: a locked video's link is never sent.
 */
export function useCourseVideos(courseId: string | undefined) {
  const { user, isAdmin, loading: signingIn } = useAuth();
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null | undefined>(undefined);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [video, setVideo] = useState<{ lessonId: string; data: LessonVideo | null } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => (courseId ? watchLessons(courseId, setLessons) : undefined), [courseId]);

  useEffect(() => {
    // Until sign-in settles, a student would briefly look like a visitor.
    setEnrollment(undefined);
    if (!courseId || signingIn) return;
    if (!user) {
      setEnrollment(null);
      return;
    }
    return onSnapshot(
      doc(db, 'enrollments', `${user.uid}_${courseId}`),
      (snap) =>
        setEnrollment(
          snap.exists()
            ? ({ ...snap.data({ serverTimestamps: 'estimate' }), id: snap.id } as Enrollment)
            : null,
        ),
      () => setEnrollment(null),
    );
  }, [user, courseId, signingIn]);

  // Opens the next video at midnight without a page refresh.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const enrolled = enrollment?.active === true;
  const progress = enrollment?.progress ?? {};

  const states: LessonState[] = (lessons ?? []).map((lesson, i, all) => {
    if (enrolled && progress[lesson.id]) return 'watched';
    if (isAdmin || lesson.isFreePreview) return 'open';
    if (!enrolled) return 'enroll';
    if (i === 0) return 'open';
    const before = progress[all[i - 1].id];
    if (!before) return 'previous';
    return indianDay(toMillis(before)) < indianDay(now) ? 'open' : 'tomorrow';
  });

  const canWatch = (i: number) => states[i] === 'open' || states[i] === 'watched';
  const watchedCount = states.filter((s) => s === 'watched').length;

  // Start on the newest video the student has not finished, else the last one open.
  const chosen = lessons?.findIndex((l) => l.id === chosenId) ?? -1;
  const nextUp = states.indexOf('open');
  const activeIndex =
    chosen >= 0 && canWatch(chosen)
      ? chosen
      : nextUp >= 0
        ? nextUp
        : Math.max(0, states.lastIndexOf('watched'));
  const active = lessons && canWatch(activeIndex) ? lessons[activeIndex] : undefined;
  const activeId = active?.id;

  // Stay on the same video when it becomes "watched".
  useEffect(() => {
    if (activeId && enrollment !== undefined) setChosenId((id) => id ?? activeId);
  }, [activeId, enrollment]);

  useEffect(() => {
    if (!courseId || !activeId || enrollment === undefined) return;
    let current = true;
    fetchLessonVideo(courseId, activeId)
      .catch(() => null)
      .then((data) => current && setVideo({ lessonId: activeId, data }));
    return () => {
      current = false;
    };
  }, [courseId, activeId, enrollment === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  const markWatched = useCallback(
    async (lessonId: string) => {
      if (!user || !courseId) return;
      await setDoc(
        doc(db, 'enrollments', `${user.uid}_${courseId}`),
        { progress: { [lessonId]: serverTimestamp() }, lastWatched: lessonId },
        { merge: true },
      );
    },
    [user, courseId],
  );

  return {
    loading: lessons === null || enrollment === undefined,
    lessons: lessons ?? [],
    states,
    enrolled,
    watchedCount,
    active,
    activeIndex,
    canWatch,
    select: setChosenId,
    /** undefined while loading, null when it could not be opened */
    video: video && video.lessonId === activeId ? video.data : undefined,
    markWatched,
  };
}

export type CourseVideos = ReturnType<typeof useCourseVideos>;
