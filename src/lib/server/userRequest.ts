import 'server-only';
import { EMAIL_PATTERN, PASSWORD_MIN_LENGTH } from '@/lib/shared/validationRules';

// チェック結果（OK なら値、NG ならエラーメッセージ）
type ParseResult<T> = { ok: true; input: T } | { ok: false; message: string };

// 文字列なら前後の空白を除いて返す（文字列でなければ空文字）
function toTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

// パスワードの文字数チェック（問題があればエラーメッセージを返す）
function validatePassword(password: string): string | null {
  return password.length < PASSWORD_MIN_LENGTH
    ? `パスワードは${PASSWORD_MIN_LENGTH}文字以上で入力してください。`
    : null;
}

// ログインの入力（メールアドレス・パスワード）をチェックする
export function parseLoginInput(body: unknown): ParseResult<{ email: string; password: string }> {
  const { email, password } = (body ?? {}) as Record<string, unknown>;
  const trimmedEmail = toTrimmedString(email);

  if (trimmedEmail === '' || typeof password !== 'string' || password.trim() === '') {
    return { ok: false, message: 'メールアドレスとパスワードを入力してください。' };
  }

  return { ok: true, input: { email: trimmedEmail, password } };
}

// 会員情報（氏名・メールアドレス）をチェックする（会員情報の編集）
export function parseProfileInput(body: unknown): ParseResult<{ name: string; email: string }> {
  const { name, email } = (body ?? {}) as Record<string, unknown>;
  const trimmedName = toTrimmedString(name);
  const trimmedEmail = toTrimmedString(email);

  if (trimmedName === '' || trimmedEmail === '') {
    return { ok: false, message: 'すべての項目を入力してください。' };
  }
  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return { ok: false, message: '正しいメールアドレスの形式で入力してください。' };
  }

  return { ok: true, input: { name: trimmedName, email: trimmedEmail } };
}

// 会員登録の入力（氏名・メールアドレス・パスワード）をチェックする
export function parseRegisterInput(
  body: unknown,
): ParseResult<{ name: string; email: string; password: string }> {
  const profile = parseProfileInput(body);
  if (!profile.ok) return profile;

  const { password } = (body ?? {}) as Record<string, unknown>;
  if (typeof password !== 'string' || password.trim() === '') {
    return { ok: false, message: 'すべての項目を入力してください。' };
  }

  const passwordError = validatePassword(password);
  if (passwordError) return { ok: false, message: passwordError };

  return { ok: true, input: { ...profile.input, password } };
}

// パスワード変更の入力（現在のパスワード・新しいパスワード）をチェックする
export function parsePasswordChangeInput(
  body: unknown,
): ParseResult<{ oldPassword: string; newPassword: string }> {
  const { oldPassword, newPassword } = (body ?? {}) as Record<string, unknown>;

  if (
    typeof oldPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    oldPassword.trim() === '' ||
    newPassword.trim() === ''
  ) {
    return { ok: false, message: 'すべての項目を入力してください。' };
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) return { ok: false, message: passwordError };

  return { ok: true, input: { oldPassword, newPassword } };
}
