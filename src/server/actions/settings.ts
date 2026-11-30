'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { db } from '../db';
import { requireUser, revokeOtherSessions } from '../session';
import { limiters } from '../rate-limit';
import { deleteImage, ImageError, storeAvatar } from '../images';
import { fail, succeed, type ActionState } from '@/lib/action-state';
import { changePasswordSchema, formFields, profileSchema, toFieldErrors } from '@/lib/validation';

export async function updateProfileAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser('/settings');
  if (!limiters.write(`write:${user.id}`).allowed) return fail('ทำรายการถี่เกินไป กรุณารอสักครู่');

  const parsed = profileSchema.safeParse(formFields(form, ['displayName', 'username', 'bio']));
  if (!parsed.success) return fail('กรุณาตรวจสอบข้อมูล', toFieldErrors(parsed.error));

  const avatar = form.get('avatar');
  let avatarKey: string | undefined;
  if (avatar instanceof File && avatar.size > 0) {
    try {
      avatarKey = await storeAvatar(avatar);
    } catch (error) {
      if (error instanceof ImageError) return fail(error.message, { avatar: error.message });
      throw error;
    }
  }

  try {
    await db.user.update({
      where: { id: user.id },
      data: { ...parsed.data, ...(avatarKey ? { avatarKey } : {}) },
    });
  } catch (error) {
    await deleteImage(avatarKey);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return fail('ชื่อผู้ใช้นี้ถูกใช้แล้ว', { username: 'ชื่อผู้ใช้นี้ถูกใช้แล้ว' });
    }
    throw error;
  }

  if (avatarKey) await deleteImage(user.avatarKey);
  revalidatePath('/', 'layout');
  return succeed('บันทึกโปรไฟล์แล้ว');
}

export async function changePasswordAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser('/settings');
  if (!limiters.auth(`password:${user.id}`).allowed) return fail('ลองหลายครั้งเกินไป กรุณารอสักครู่');

  const parsed = changePasswordSchema.safeParse(
    formFields(form, ['currentPassword', 'newPassword', 'confirmPassword']),
  );
  if (!parsed.success) return fail('กรุณาตรวจสอบข้อมูล', toFieldErrors(parsed.error));

  const account = await db.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!(await bcrypt.compare(parsed.data.currentPassword, account.passwordHash))) {
    return fail('รหัสผ่านปัจจุบันไม่ถูกต้อง', { currentPassword: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 12) },
  });
  await revokeOtherSessions(user.id);
  return succeed('เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นถูกออกจากระบบ');
}
