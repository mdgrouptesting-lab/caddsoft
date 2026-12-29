'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Lock, PlayCircle } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Badge, Button, Spinner } from '@/components/ui';
import type { CourseVideos, LessonState } from '@/lib/use-course-videos';
import { cn, secondsToClock } from '@/lib/utils';

const LOCK_REASON: Partial<Record<LessonState, string>> = {
  tomorrow: 'Opens tomorrow',
  previous: 'Watch the previous video first',
  enroll: 'Enroll to unlock',
};

/** Plays the chosen video. An enrolled student's first viewing cannot skip ahead. */
export function LessonPlayer({ videos, poster }: { videos: CourseVideos; poster?: string }) {
  const { user } = useAuth();
  const { active, activeIndex, states, video, enrolled, markWatched } = videos;
  const element = useRef<HTMLVideoElement>(null);
  const furthest = useRef(0);
  const savedAt = useRef(0);
  const [saveFailed, setSaveFailed] = useState(false);

  const lessonId = active?.id;
  const mustWatch = enrolled && states[activeIndex] === 'open';
  const storageKey = `cadd-video:${user?.uid}:${lessonId}`;

  useEffect(() => {
    furthest.current = 0;
    savedAt.current = 0;
    setSaveFailed(false);
  }, [lessonId]);

  async function finish() {
    if (!mustWatch || !lessonId) return;
    try {
      await markWatched(lessonId);
      localStorage.removeItem(storageKey);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  if (!active || video === undefined || video === null) {
    return (
      <div className="grid aspect-video w-full place-items-center rounded-2xl bg-ink-950 px-6 text-center text-[14px] text-slate-300 shadow-soft">
        {active && video === undefined ? (
          <Spinner className="h-7 w-7" />
        ) : active ? (
          'This video could not be opened. Please refresh the page and try again.'
        ) : (
          <span className="flex flex-col items-center gap-3">
            <Lock size={30} /> Enroll in this course to watch its videos.
          </span>
        )}
      </div>
    );
  }

  return (
    <div>
      <video
        ref={element}
        key={active.id}
        src={video.url}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
        onLoadedMetadata={(e) => {
          if (!mustWatch) return;
          // Continue where the student stopped last time.
          const saved = Number(localStorage.getItem(storageKey)) || 0;
          if (saved > 0 && saved < e.currentTarget.duration - 2) {
            furthest.current = saved;
            e.currentTarget.currentTime = saved;
          }
        }}
        onTimeUpdate={(e) => {
          const { currentTime, seeking } = e.currentTarget;
          if (!mustWatch || seeking || currentTime > furthest.current + 5) return;
          furthest.current = Math.max(furthest.current, currentTime);
          if (furthest.current - savedAt.current > 5) {
            savedAt.current = furthest.current;
            localStorage.setItem(storageKey, String(Math.floor(furthest.current)));
          }
        }}
        onSeeking={(e) => {
          if (mustWatch && e.currentTarget.currentTime > furthest.current + 1) {
            e.currentTarget.currentTime = furthest.current;
          }
        }}
        onEnded={(e) => {
          if (e.currentTarget.duration - furthest.current < 3) void finish();
        }}
        className="aspect-video w-full rounded-2xl bg-black shadow-soft"
      >
        Your browser does not support the video tag.
      </video>

      {mustWatch && !saveFailed && (
        <p className="mt-3 text-[13px] text-slate-500">
          Watch this video to the end. The next one opens tomorrow.
        </p>
      )}
      {saveFailed && (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 text-[13.5px] font-medium text-rose-600">
          We could not save that you finished this video.
          <Button size="sm" variant="outline" onClick={() => void finish()}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

/** Every video of the course. Locked ones show a lock and why they are locked. */
export function LessonList({ videos, onSelect }: { videos: CourseVideos; onSelect?: () => void }) {
  const { lessons, states, active, canWatch, select, enrolled } = videos;
  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
      {lessons.map((l, i) => {
        const open = canWatch(i);
        const playing = l.id === active?.id;
        const Icon = states[i] === 'watched' ? CheckCircle2 : open ? PlayCircle : Lock;
        return (
          <li key={l.id}>
            <button
              type="button"
              disabled={!open}
              aria-current={playing || undefined}
              onClick={() => {
                select(l.id);
                onSelect?.();
              }}
              className={cn(
                'flex w-full items-center gap-3 px-5 py-3.5 text-left transition',
                playing ? 'bg-brand-50 dark:bg-brand-950/40' : open && 'hover:bg-slate-50 dark:hover:bg-slate-800/50',
                !open && 'cursor-not-allowed bg-slate-50/70 dark:bg-slate-900/40',
              )}
            >
              <span className="w-5 shrink-0 text-[12px] font-bold tabular-nums text-slate-400">
                {String(i + 1).padStart(2, '0')}
              </span>
              <Icon
                size={18}
                className={cn(
                  'shrink-0',
                  states[i] === 'watched' ? 'text-emerald-600' : open ? 'text-brand-600' : 'text-slate-400',
                )}
              />
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    'block truncate text-[14px] font-medium',
                    open ? 'text-slate-800 dark:text-slate-200' : 'text-slate-500',
                  )}
                >
                  {l.title}
                </span>
                {!open && (
                  <span className="block text-[12px] text-slate-500">{LOCK_REASON[states[i]]}</span>
                )}
              </span>
              {!enrolled && l.isFreePreview && <Badge tone="green">Free</Badge>}
              {l.durationSeconds ? (
                <span className="shrink-0 text-[12px] tabular-nums text-slate-500">
                  {secondsToClock(l.durationSeconds)}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
