import 'server-only';
import { DATE_PATTERN, MONTH_PATTERN } from '@/lib/shared/validationRules';

// 入力チェックの結果（OK ならチェック済みの値、NG ならエラーメッセージ）
// ※各 API の parse〇〇Input 関数はすべてこの形で返す
export type ParseResult<T> = { ok: true; input: T } | { ok: false; message: string };

// チェック OK の結果を作る
export function valid<T>(input: T): ParseResult<T> {
  return { ok: true, input };
}

// チェック NG の結果を作る
export function invalid(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

// リクエストの中身（JSON）を、項目名で取り出せる形にする（null などは空のオブジェクト扱い）
export function toRecord(body: unknown): Record<string, unknown> {
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
}

// 文字列なら前後の空白を除いて返す（文字列でなければ空文字）
export function toTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

// 空白だけでない文字列か
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

// 整数か
export function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

// 「YYYY-MM-DD」形式の文字列か
export function isDateString(value: unknown): value is string {
  return typeof value === 'string' && DATE_PATTERN.test(value);
}

// 「YYYY-MM」形式の文字列か
export function isMonthString(value: unknown): value is string {
  return typeof value === 'string' && MONTH_PATTERN.test(value);
}
