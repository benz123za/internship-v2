'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { deletePostAction } from '@/server/actions/posts';
import { Button } from '@/components/ui/button';
import { TrashIcon } from '@/components/ui/icons';

/** Owner-only delete with a native <dialog> confirmation. */
export function DeletePostButton({ postId }: { postId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const handleConfirm = () => {
    setError(null);
    startTransition(async () => {
      // On success the action redirects, so we only get here on failure.
      const result = await deletePostAction(postId);
      if (!result.ok) setError(result.message ?? 'ลบไม่สำเร็จ');
    });
  };

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setIsOpen(true)}>
        <TrashIcon className="size-4" /> ลบผลงาน
      </Button>

      <dialog
        ref={dialogRef}
        onClose={() => setIsOpen(false)}
        aria-labelledby="delete-post-title"
        className="w-[min(92vw,26rem)] rounded-card border border-line bg-surface p-6 text-ink shadow-pop backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
      >
        <h2 id="delete-post-title" className="font-display text-xl font-semibold">
          ลบผลงานนี้?
        </h2>
        <p className="mt-2 text-sm text-muted">รูป ความคิดเห็น และการบันทึกทั้งหมดของผลงานนี้จะหายไปถาวร</p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} disabled={isPending}>
            ยกเลิก
          </Button>
          <Button variant="danger" size="sm" onClick={handleConfirm} loading={isPending}>
            ลบถาวร
          </Button>
        </div>
      </dialog>
    </>
  );
}
