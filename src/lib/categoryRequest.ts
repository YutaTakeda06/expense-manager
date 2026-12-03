// カテゴリ名の最大文字数（DB の category_name VARCHAR(50) に合わせる）
export const CATEGORY_NAME_MAX_LENGTH = 50;

// MySQL のエラー番号
// 1062：UNIQUE 制約違反（同じユーザーで同じカテゴリ名）
// 1451：外部キー制約違反（予算・支出で使用中のカテゴリを削除しようとした）
export const MYSQL_ERROR_DUPLICATE_ENTRY = 1062;
export const MYSQL_ERROR_ROW_IS_REFERENCED = 1451;

// MySQL のエラー番号を取り出す（MySQL のエラーでなければ null）
export function getMysqlErrno(err: unknown): number | null {
  if (typeof err === 'object' && err !== null && 'errno' in err && typeof err.errno === 'number') {
    return err.errno;
  }
  return null;
}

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
