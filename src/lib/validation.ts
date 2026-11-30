import { z } from 'zod';

/** Shared limits so the UI and the server agree. */
export const LIMITS = {
  usernameMin: 3,
  usernameMax: 30,
  displayNameMax: 50,
  bioMax: 280,
  passwordMin: 8,
  passwordMax: 128,
  titleMax: 120,
  descriptionMax: 2000,
  tagsMax: 10,
  tagMax: 30,
  commentMax: 1000,
  imageMaxBytes: 8 * 1024 * 1024,
} as const;

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] as const;

const trimmed = (max: number) => z.string().trim().max(max);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(LIMITS.usernameMin, `ชื่อผู้ใช้ต้องมีอย่างน้อย ${LIMITS.usernameMin} ตัวอักษร`)
  .max(LIMITS.usernameMax, `ชื่อผู้ใช้ยาวได้ไม่เกิน ${LIMITS.usernameMax} ตัวอักษร`)
  .regex(/^[a-z0-9_.]+$/, 'ใช้ได้เฉพาะ a-z, 0-9, _ และ .');

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email('อีเมลไม่ถูกต้อง'));

export const passwordSchema = z
  .string()
  .min(LIMITS.passwordMin, `รหัสผ่านต้องมีอย่างน้อย ${LIMITS.passwordMin} ตัวอักษร`)
  .max(LIMITS.passwordMax, 'รหัสผ่านยาวเกินไป');

export const registerSchema = z.object({
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  /** username or email */
  identifier: z.string().trim().toLowerCase().min(1, 'กรุณากรอกชื่อผู้ใช้หรืออีเมล'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน').max(LIMITS.passwordMax),
});

/** Turns "a, b  #c" or ["a","b"] into a clean, unique, lowercase tag list. */
export const parseTags = (raw: string): string[] => {
  const tags = raw
    .split(/[,\s#]+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0 && t.length <= LIMITS.tagMax);
  return [...new Set(tags)].slice(0, LIMITS.tagsMax);
};

export const postSchema = z.object({
  title: trimmed(LIMITS.titleMax).min(1, 'กรุณาใส่ชื่อผลงาน'),
  description: trimmed(LIMITS.descriptionMax).default(''),
  tags: z.string().default('').transform(parseTags),
});

export const commentSchema = z.object({
  postId: z.string().min(1).max(40),
  body: trimmed(LIMITS.commentMax).min(1, 'พิมพ์ความคิดเห็นก่อนส่ง'),
});

export const profileSchema = z.object({
  displayName: trimmed(LIMITS.displayNameMax).min(1, 'กรุณาใส่ชื่อที่แสดง'),
  username: usernameSchema,
  bio: trimmed(LIMITS.bioMax).default(''),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'กรุณากรอกรหัสผ่านปัจจุบัน'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'รหัสผ่านใหม่ไม่ตรงกัน',
    path: ['confirmPassword'],
  });

export type FieldErrors = Record<string, string>;

/** Flattens zod issues to { field: firstMessage } for form display. */
export const toFieldErrors = (error: z.ZodError): FieldErrors => {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    out[key] ??= issue.message;
  }
  return out;
};

/** Reads string fields from FormData (files and missing keys become ''). */
export const formFields = <K extends string>(form: FormData, keys: readonly K[]) =>
  Object.fromEntries(
    keys.map((k) => {
      const v = form.get(k);
      return [k, typeof v === 'string' ? v : ''];
    }),
  ) as Record<K, string>;
