'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { Prisma } from '@prisma/client';
import { db } from '../db';
import { createSession, destroySession } from '../session';
import { clientIp, limiters } from '../rate-limit';
import { fail, type ActionState } from '@/lib/action-state';
import { formFields, loginSchema, registerSchema, toFieldErrors } from '@/lib/validation';
import { safeNextPath } from '@/lib/safe-redirect';

const BCRYPT_COST = 12;
// Compared against when the user doesn't exist, so timing doesn't reveal valid usernames.
const DUMMY_HASH = '$2b$12$V8cSKcGpMwAgIxQcLRvGKOKub45GIfaHGOnmZRDC/GTu51hP/hzHu';

const rateLimited = async (): Promise<ActionState | null> => {
  const { allowed, retryAfterMs } = limiters.auth(`auth:${await clientIp()}`);
  if (allowed) return null;
  const minutes = Math.ceil(retryAfterMs / 60_000);
  return fail(`ลองหลายครั้งเกินไป กรุณารอ ${minutes} นาทีแล้วลองใหม่`);
};

export async function registerAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const limited = await rateLimited();
  if (limited) return limited;

  const parsed = registerSchema.safeParse(formFields(form, ['username', 'email', 'password']));
  if (!parsed.success) return fail('กรุณาตรวจสอบข้อมูล', toFieldErrors(parsed.error));
  const { username, email, password } = parsed.data;

  let userId: string;
  try {
    const user = await db.user.create({
      data: {
        username,
        email,
        displayName: username,
        passwordHash: await bcrypt.hash(password, BCRYPT_COST),
      },
      select: { id: true },
    });
    userId = user.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = String(error.meta?.target ?? '');
      return target.includes('email')
        ? fail('อีเมลนี้ถูกใช้แล้ว', { email: 'อีเมลนี้ถูกใช้แล้ว' })
        : fail('ชื่อผู้ใช้นี้ถูกใช้แล้ว', { username: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว' });
    }
    throw error;
  }

  await createSession(userId);
  redirect(safeNextPath(form.get('next')) ?? '/');
}

export async function loginAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const limited = await rateLimited();
  if (limited) return limited;

  const parsed = loginSchema.safeParse(formFields(form, ['identifier', 'password']));
  if (!parsed.success) return fail('กรุณาตรวจสอบข้อมูล', toFieldErrors(parsed.error));
  const { identifier, password } = parsed.data;

  if (!limiters.loginAccount(`login:${identifier}`).allowed) {
    return fail('บัญชีนี้มีการพยายามเข้าสู่ระบบหลายครั้ง กรุณารอ 15 นาที');
  }

  const user = await db.user.findUnique({
    where: identifier.includes('@') ? { email: identifier } : { username: identifier },
    select: { id: true, passwordHash: true },
  });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return fail('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');

  await createSession(user.id);
  redirect(safeNextPath(form.get('next')) ?? '/');
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/');
}
