import 'server-only';
import { CATEGORY_NAME_MAX_LENGTH } from '@/lib/shared/validationRules';

// カテゴリ追加・更新リクエストのカテゴリ名をチェックする
export function parseCategoryName(
  body: unknown,
): { ok: true; name: string } | { ok: false; message: string } {
  const { categoryName } = (body ?? {}) as Record<string, unknown>;

  const name = typeof categoryName === 'string' ? categoryName.trim() : '';
  if (name === '') {
    return { ok: false, message: 'カテゴリ名を入力してください。' };
  }
  if (name.length > CATEGORY_NAME_MAX_LENGTH) {
    return {
      ok: false,
      message: `カテゴリ名は${CATEGORY_NAME_MAX_LENGTH}文字以内で入力してください。`,
    };
  }

  return { ok: true, name };
}
