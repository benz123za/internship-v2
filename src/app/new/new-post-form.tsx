'use client';
/* eslint-disable @next/next/no-img-element -- local object URL preview */

import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { createPostAction } from '@/server/actions/posts';
import { initialActionState } from '@/lib/action-state';
import { ACCEPTED_IMAGE_TYPES, LIMITS, parseTags } from '@/lib/validation';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { FormMessage, TextAreaField, TextField } from '@/components/ui/field';
import { ImageIcon } from '@/components/ui/icons';

const MAX_MB = LIMITS.imageMaxBytes / 1024 / 1024;

const checkFile = (file: File): string | null => {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'รองรับเฉพาะไฟล์ JPG, PNG, WEBP หรือ GIF';
  }
  if (file.size > LIMITS.imageMaxBytes) return `ไฟล์ต้องไม่เกิน ${MAX_MB}MB`;
  return null;
};

export function NewPostForm() {
  const [state, formAction, isPending] = useActionState(createPostAction, initialActionState);
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [tagsRaw, setTagsRaw] = useState('');

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const selectFile = (file: File | undefined) => {
    const input = inputRef.current;
    if (!file || !input) return;
    const problem = checkFile(file);
    setFileError(problem);
    if (problem) {
      input.value = '';
      setPreview(null);
      return;
    }
    // Keep the dropped file in the real <input> so FormData includes it.
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    setPreview(URL.createObjectURL(file));
  };

  const tags = parseTags(tagsRaw);
  const imageError = fileError ?? state.fieldErrors?.image;

  return (
    <form
      // Submit manually so React doesn't auto-reset the form (and the chosen file) on validation errors.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div>
        <label
          htmlFor="image"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            selectFile(e.dataTransfer.files[0]);
          }}
          className={cn(
            'relative flex min-h-80 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-card border-2 border-dashed bg-surface p-4 text-center transition-colors',
            isDragging ? 'border-lume bg-lume/5' : 'border-line hover:border-ink/30',
            imageError && 'border-danger',
          )}
        >
          {preview ? (
            <img src={preview} alt="ตัวอย่างรูปที่เลือก" className="max-h-[60vh] w-auto rounded-xl object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-3 text-muted">
              <span className="grid size-14 place-items-center rounded-full bg-sunken text-lume">
                <ImageIcon className="size-6" />
              </span>
              <span className="font-semibold text-ink">ลากรูปมาวาง หรือคลิกเพื่อเลือก</span>
              <span className="text-sm">JPG, PNG, WEBP หรือ GIF ไม่เกิน {MAX_MB}MB</span>
            </span>
          )}
          <input
            ref={inputRef}
            id="image"
            name="image"
            type="file"
            required
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            onChange={(e) => selectFile(e.target.files?.[0])}
            aria-invalid={imageError ? true : undefined}
            aria-describedby={imageError ? 'image-error' : undefined}
            className="sr-only"
          />
        </label>
        {preview && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-2 text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            เปลี่ยนรูป
          </button>
        )}
        {imageError && (
          <p id="image-error" role="alert" className="mt-2 text-sm text-danger">
            {imageError}
          </p>
        )}
      </div>

      <div className="space-y-5">
        <TextField
          label="ชื่อผลงาน"
          name="title"
          required
          maxLength={LIMITS.titleMax}
          placeholder="เช่น แมวส้มยามเย็น"
          error={state.fieldErrors?.title}
        />
        <TextAreaField
          label="คำอธิบาย"
          name="description"
          maxLength={LIMITS.descriptionMax}
          placeholder="เล่าที่มา เทคนิค หรือแรงบันดาลใจ (ไม่บังคับ)"
          error={state.fieldErrors?.description}
        />
        <TextField
          label="แท็ก"
          name="tags"
          value={tagsRaw}
          onChange={(e) => setTagsRaw(e.target.value)}
          placeholder="watercolor, cat, ภาพประกอบ"
          error={state.fieldErrors?.tags}
          hint={`คั่นด้วยเว้นวรรคหรือจุลภาค สูงสุด ${LIMITS.tagsMax} แท็ก`}
        />
        {tags.length > 0 && (
          <ul aria-label="แท็กที่จะใช้" className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag} className="rounded-full bg-sunken px-3 py-1 text-sm text-muted">
                #{tag}
              </li>
            ))}
          </ul>
        )}

        {!state.ok && state.message && !state.fieldErrors && <FormMessage message={state.message} />}

        <Button type="submit" size="lg" loading={isPending} className="w-full">
          {isPending ? 'กำลังอัปโหลด…' : 'เผยแพร่ผลงาน'}
        </Button>
      </div>
    </form>
  );
}
