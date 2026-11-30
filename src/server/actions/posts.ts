'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '../db';
import { requireUser } from '../session';
import { clientIp, limiters } from '../rate-limit';
import { deleteImage, ImageError, storePostImage } from '../images';
import { fail, succeed, type ActionState } from '@/lib/action-state';
import { commentSchema, formFields, postSchema, toFieldErrors } from '@/lib/validation';

const tooFast = (): ActionState => fail('ทำรายการถี่เกินไป กรุณารอสักครู่');

export async function createPostAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser('/new');
  if (!limiters.upload(`upload:${user.id}:${await clientIp()}`).allowed) return tooFast();

  const parsed = postSchema.safeParse(formFields(form, ['title', 'description', 'tags']));
  if (!parsed.success) return fail('กรุณาตรวจสอบข้อมูล', toFieldErrors(parsed.error));

  const file = form.get('image');
  if (!(file instanceof File) || file.size === 0) {
    return fail('กรุณาเลือกรูปภาพ', { image: 'กรุณาเลือกรูปภาพ' });
  }

  let image;
  try {
    image = await storePostImage(file);
  } catch (error) {
    if (error instanceof ImageError) return fail(error.message, { image: error.message });
    throw error;
  }

  let postId: string;
  try {
    const post = await db.post.create({
      data: {
        authorId: user.id,
        ...parsed.data,
        imageKey: image.key,
        width: image.width,
        height: image.height,
        blurDataUrl: image.blurDataUrl,
      },
      select: { id: true },
    });
    postId = post.id;
  } catch (error) {
    await deleteImage(image.key);
    throw error;
  }

  revalidatePath('/');
  redirect(`/p/${postId}`);
}

export async function deletePostAction(postId: string): Promise<ActionState> {
  const user = await requireUser();
  const post = await db.post.findUnique({
    where: { id: String(postId) },
    select: { authorId: true, imageKey: true },
  });
  if (!post || post.authorId !== user.id) return fail('ไม่พบผลงานหรือไม่มีสิทธิ์ลบ');

  await db.post.delete({ where: { id: String(postId) } });
  await deleteImage(post.imageKey);
  revalidatePath('/');
  redirect(`/u/${user.username}`);
}

export async function addCommentAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser();
  if (!limiters.write(`write:${user.id}`).allowed) return tooFast();

  const parsed = commentSchema.safeParse(formFields(form, ['postId', 'body']));
  if (!parsed.success) return fail('กรุณาตรวจสอบข้อมูล', toFieldErrors(parsed.error));

  const exists = await db.post.count({ where: { id: parsed.data.postId } });
  if (!exists) return fail('ไม่พบผลงานนี้');

  await db.comment.create({
    data: { postId: parsed.data.postId, authorId: user.id, body: parsed.data.body },
  });
  revalidatePath(`/p/${parsed.data.postId}`);
  return succeed();
}

/** Comment author or post owner may delete. */
export async function deleteCommentAction(commentId: string): Promise<ActionState> {
  const user = await requireUser();
  const comment = await db.comment.findUnique({
    where: { id: String(commentId) },
    select: { authorId: true, postId: true, post: { select: { authorId: true } } },
  });
  if (!comment || (comment.authorId !== user.id && comment.post.authorId !== user.id)) {
    return fail('ไม่มีสิทธิ์ลบความคิดเห็นนี้');
  }
  await db.comment.delete({ where: { id: String(commentId) } });
  revalidatePath(`/p/${comment.postId}`);
  return succeed();
}
