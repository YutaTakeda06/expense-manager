import 'server-only';
import {
  invalid,
  isNonEmptyString,
  toRecord,
  toTrimmedString,
  valid,
  type ParseResult,
} from '@/lib/server/validators';
import { EMAIL_PATTERN, PASSWORD_MIN_LENGTH } from '@/lib/shared/validationRules';

// 未入力の項目があるときのメッセージ
const REQUIRED_MESSAGE = 'すべての項目を入力してください。';

// パスワードの文字数チェック（問題があればエラーメッセージを返す）
function validatePassword(password: string): string | null {
  return password.length < PASSWORD_MIN_LENGTH
    ? `パスワードは${PASSWORD_MIN_LENGTH}文字以上で入力してください。`
    : null;
}

// ログインの入力（メールアドレス・パスワード）をチェックする
export function parseLoginInput(body: unknown): ParseResult<{ email: string; password: string }> {
  const { email, password } = toRecord(body);
  const trimmedEmail = toTrimmedString(email);

  if (trimmedEmail === '' || !isNonEmptyString(password)) {
    return invalid('メールアドレスとパスワードを入力してください。');
  }

  return valid({ email: trimmedEmail, password });
}

// 会員情報（氏名・メールアドレス）をチェックする（会員情報の編集）
export function parseProfileInput(body: unknown): ParseResult<{ name: string; email: string }> {
  const { name, email } = toRecord(body);
  const trimmedName = toTrimmedString(name);
  const trimmedEmail = toTrimmedString(email);

  if (trimmedName === '' || trimmedEmail === '') {
    return invalid(REQUIRED_MESSAGE);
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return invalid('正しいメールアドレスの形式で入力してください。');
  }

  return valid({ name: trimmedName, email: trimmedEmail });
}

// 会員登録の入力（氏名・メールアドレス・パスワード）をチェックする
export function parseRegisterInput(
  body: unknown,
): ParseResult<{ name: string; email: string; password: string }> {
  const profile = parseProfileInput(body);
  if (!profile.ok) return profile;

  const { password } = toRecord(body);
  if (!isNonEmptyString(password)) {
    return invalid(REQUIRED_MESSAGE);
  }

  const passwordError = validatePassword(password);
  if (passwordError) return invalid(passwordError);

  return valid({ ...profile.input, password });
}

// パスワード変更の入力（現在のパスワード・新しいパスワード）をチェックする
export function parsePasswordChangeInput(
  body: unknown,
): ParseResult<{ oldPassword: string; newPassword: string }> {
  const { oldPassword, newPassword } = toRecord(body);

  if (!isNonEmptyString(oldPassword) || !isNonEmptyString(newPassword)) {
    return invalid(REQUIRED_MESSAGE);
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) return invalid(passwordError);

  return valid({ oldPassword, newPassword });
}
