'use client';

/* eslint-disable @next/next/no-img-element -- local blob preview of the chosen avatar */
import { useActionState, useEffect, useState } from 'react';
import { updateProfileAction } from '@/server/actions/settings';
import { initialActionState } from '@/lib/action-state';
import { ACCEPTED_IMAGE_TYPES, LIMITS } from '@/lib/validation';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { FormMessage, TextAreaField, TextField } from '@/components/ui/field';
import { ImageIcon } from '@/components/ui/icons';

type Account = {
  username: string;
  displayName: string;
  bio: string;
  avatarKey: string | null;
};

export function ProfileForm({ account }: { account: Account }) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialActionState);
  const [preview, setPreview] = useState<string | null>(null);
  const [bio, setBio] = useState(account.bio);
  const errors = state.fieldErrors;

  // Revoke the previous blob URL whenever it changes or the form unmounts.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  return (
    <form action={formAction} className="mt-6 space-y-6">
      <FormMessage ok={state.ok} message={state.message} />

      <div className="flex items-center gap-5">
        {preview ? (
          <img src={preview} alt="" width={80} height={80} className="size-20 rounded-full object-cover ring-1 ring-line" />
        ) : (
          <Avatar user={account} size={80} />
        )}
        <div className="space-y-1.5">
          <label
            htmlFor="avatar"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold transition-colors hover:border-ink/40 focus-within:ring-2 focus-within:ring-lume"
          >
            <ImageIcon className="size-4" />
            เปลี่ยนรูปโปรไฟล์
            <input
              id="avatar"
              name="avatar"
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(',')}
              onChange={handleAvatarChange}
              className="sr-only"
              aria-invalid={errors?.avatar ? true : undefined}
              aria-describedby={errors?.avatar ? 'avatar-error' : undefined}
            />
          </label>
          {errors?.avatar ? (
            <p id="avatar-error" role="alert" className="text-sm text-danger">{errors.avatar}</p>
          ) : (
            <p className="text-sm text-muted">JPG, PNG, WEBP หรือ GIF ไม่เกิน {LIMITS.imageMaxBytes / 1024 / 1024}MB</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="ชื่อที่แสดง"
          name="displayName"
          defaultValue={account.displayName}
          maxLength={LIMITS.displayNameMax}
          required
          error={errors?.displayName}
        />
        <TextField
          label="ชื่อผู้ใช้"
          name="username"
          defaultValue={account.username}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={LIMITS.usernameMax}
          required
          error={errors?.username}
          hint={`artlume/u/${account.username}`}
        />
      </div>

      <TextAreaField
        label="แนะนำตัว"
        name="bio"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        maxLength={LIMITS.bioMax}
        error={errors?.bio}
        hint={`${[...bio].length}/${LIMITS.bioMax}`}
        placeholder="เล่าสั้น ๆ ว่าคุณวาดอะไร ใช้เครื่องมืออะไร"
      />

      <div className="flex justify-end">
        <Button type="submit" loading={isPending}>
          {isPending ? 'กำลังบันทึก…' : 'บันทึกโปรไฟล์'}
        </Button>
      </div>
    </form>
  );
}
