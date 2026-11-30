'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { setFollowAction, setSaveAction, type ToggleResult } from '@/server/actions/social';
import { Button } from '@/components/ui/button';
import { BookmarkIcon } from '@/components/ui/icons';
import { compactNumber } from '@/lib/format';

type State = { active: boolean; count: number };

/**
 * Optimistic on/off toggle backed by an idempotent server action.
 * Redirects to login when signed out; rolls back with a message on failure.
 */
function useToggle(
  initial: State,
  run: (next: boolean) => Promise<ToggleResult>,
  loginNext: string,
) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const toggle = () => {
    const next = !optimistic.active;
    setError(null);
    startTransition(async () => {
      setOptimistic({ active: next, count: Math.max(0, optimistic.count + (next ? 1 : -1)) });
      const result = await run(next);
      if (result.ok) {
        setState({ active: result.active, count: result.count });
        router.refresh(); // keep server-rendered counts (followers, saves) in sync
      } else if (result.reason === 'auth') {
        router.push(`/login?next=${encodeURIComponent(loginNext)}`);
      } else {
        setError(result.reason === 'rate_limited' ? 'ทำรายการถี่เกินไป' : 'ทำรายการไม่สำเร็จ');
      }
    });
  };
  return { state: optimistic, toggle, isPending, error };
}

export function SaveButton({ postId, saved, count }: { postId: string; saved: boolean; count: number }) {
  const { state, toggle, error } = useToggle(
    { active: saved, count },
    (next) => setSaveAction(postId, next),
    `/p/${postId}`,
  );
  return (
    <div className="flex items-center gap-2">
      <Button
        variant={state.active ? 'ink' : 'primary'}
        onClick={toggle}
        aria-pressed={state.active}
        className="min-w-28"
      >
        <BookmarkIcon filled={state.active} className="size-4" />
        {state.active ? 'บันทึกแล้ว' : 'บันทึก'}
        <span className="tabular-nums opacity-70">{compactNumber(state.count)}</span>
      </Button>
      {error && <span role="alert" className="text-sm text-danger">{error}</span>}
    </div>
  );
}

type FollowProps = {
  username: string;
  following: boolean;
  /** Only used for the optimistic count; defaults to 0 where it isn't shown. */
  followerCount?: number;
  size?: 'sm' | 'md';
};

export function FollowButton({ username, following, followerCount = 0, size = 'md' }: FollowProps) {
  const { state, toggle, error } = useToggle(
    { active: following, count: followerCount },
    (next) => setFollowAction(username, next),
    `/u/${username}`,
  );
  return (
    <span className="inline-flex items-center gap-2">
      <Button
        size={size}
        variant={state.active ? 'outline' : 'ink'}
        onClick={toggle}
        aria-pressed={state.active}
        className="group/follow min-w-24"
      >
        {state.active ? (
          <>
            <span className="group-hover/follow:hidden">กำลังติดตาม</span>
            <span className="hidden text-danger group-hover/follow:inline">เลิกติดตาม</span>
          </>
        ) : (
          'ติดตาม'
        )}
      </Button>
      {error && <span role="alert" className="text-sm text-danger">{error}</span>}
    </span>
  );
}
