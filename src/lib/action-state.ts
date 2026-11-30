import type { FieldErrors } from './validation';

/** Result shape every form Server Action returns (used with useActionState). */
export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
};

export const initialActionState: ActionState = { ok: false };

export const fail = (message: string, fieldErrors?: FieldErrors): ActionState => ({
  ok: false,
  message,
  fieldErrors,
});

export const succeed = (message?: string): ActionState => ({ ok: true, message });
