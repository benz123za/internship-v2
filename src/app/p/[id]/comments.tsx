'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { addCommentAction, deleteCommentAction } from '@/server/actions/posts';
import type { CommentView } from '@/server/queries/posts';
import { initialActionState } from '@/lib/action-state';
import { LIMITS } from '@/lib/validation';
import { timeAgo } from '@/lib/format';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { TrashIcon } from '@/components/ui/icons';

type Props = { postId: string; comments: CommentView[]; isSignedIn: boolean };

export function Comments({ postId, comments, isSignedIn }: Props) {
  return (
    <section aria-labelledby="comments-title" className="mt-6">
      <h2 id="comments-title" className="mb-4 flex items-baseline gap-2 font-display text-xl font-semibold">
        ความคิดเห็น <span className="font-sans text-sm font-normal text-muted">{comments.length}</span>
      </h2>

      {isSignedIn ? (
        <CommentForm postId={postId} />
      ) : (
        <p className="rounded-xl bg-sunken px-4 py-3 text-sm text-muted">
          <Link href={`/login?next=${encodeURIComponent(`/p/${postId}`)}`} className="font-semibold text-lume underline-offset-4 hover:underline">
            เข้าสู่ระบบ
          </Link>{' '}
          เพื่อร่วมแสดงความคิดเห็น
        </p>
      )}

      {comments.length === 0 ? (
        <p className="mt-6 text-sm text-muted">ยังไม่มีความคิดเห็น เป็นคนแรกที่ทักทายเลย</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {comments.map((c) => (
            <CommentItem key={c.id} comment={c} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CommentForm({ postId }: { postId: string }) {
  const [state, formAction, isPending] = useActionState(addCommentAction, initialActionState);
  const [body, setBody] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the box after a successful submit.
  useEffect(() => {
    if (state.ok) setBody('');
  }, [state]);

  const error = state.fieldErrors?.body ?? (!state.ok ? state.message : undefined);
  const remaining = LIMITS.commentMax - body.length;

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="postId" value={postId} />
      <label htmlFor="comment-body" className="sr-only">
        เขียนความคิดเห็น
      </label>
      <textarea
        id="comment-body"
        name="body"
        rows={2}
        required
        maxLength={LIMITS.commentMax}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) formRef.current?.requestSubmit();
        }}
        placeholder="เขียนความคิดเห็น…"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'comment-error' : undefined}
        className="w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-[0.95rem] leading-relaxed placeholder:text-muted/70 transition-colors hover:border-ink/30 focus:border-lume focus:outline-none focus:ring-4 focus:ring-lume/15"
      />
      <div className="flex items-center justify-between gap-3">
        <span className={remaining < 50 ? 'text-xs text-danger' : 'text-xs text-muted'}>
          {error ? (
            <span id="comment-error" role="alert" className="text-danger">
              {error}
            </span>
          ) : (
            `${remaining.toLocaleString('th-TH')} ตัวอักษร`
          )}
        </span>
        <Button type="submit" size="sm" loading={isPending} disabled={body.trim().length === 0}>
          ส่ง
        </Button>
      </div>
    </form>
  );
}

function CommentItem({ comment }: { comment: CommentView }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleDelete = () => {
    if (!window.confirm('ลบความคิดเห็นนี้?')) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteCommentAction(comment.id);
      if (!result.ok) setError(result.message ?? 'ลบไม่สำเร็จ');
    });
  };

  return (
    <li className={isPending ? 'flex gap-3 opacity-50 transition-opacity' : 'flex gap-3'}>
      <Link href={`/u/${comment.author.username}`} className="shrink-0 rounded-full">
        <Avatar user={comment.author} size={32} />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <Link href={`/u/${comment.author.username}`} className="font-semibold hover:underline">
            {comment.author.displayName}
          </Link>
          <time dateTime={comment.createdAt} className="text-xs text-muted">
            {timeAgo(comment.createdAt)}
          </time>
        </p>
        <p className="mt-0.5 whitespace-pre-line break-words text-[0.95rem] leading-relaxed">{comment.body}</p>
        {error && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
      {comment.canDelete && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          aria-label="ลบความคิดเห็น"
          className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-danger/10 hover:text-danger"
        >
          <TrashIcon className="size-4" />
        </button>
      )}
    </li>
  );
}
