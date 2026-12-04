import 'server-only';
import {
  invalid,
  toRecord,
  toTrimmedString,
  valid,
  type ParseResult,
} from '@/lib/server/validators';
import { CATEGORY_NAME_MAX_LENGTH } from '@/lib/shared/validationRules';

// カテゴリ追加・更新リクエストのカテゴリ名をチェックする
export function parseCategoryInput(body: unknown): ParseResult<{ name: string }> {
  const name = toTrimmedString(toRecord(body).categoryName);

  if (name === '') {
    return invalid('カテゴリ名を入力してください。');
  }
  if (name.length > CATEGORY_NAME_MAX_LENGTH) {
    return invalid(`カテゴリ名は${CATEGORY_NAME_MAX_LENGTH}文字以内で入力してください。`);
  }

  return valid({ name });
}
