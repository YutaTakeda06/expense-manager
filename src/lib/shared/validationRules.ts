// 入力値のルール（画面の入力欄と API の入力チェックの両方で使う）

// カテゴリ名の最大文字数（DB の category_name VARCHAR(50) に合わせる）
export const CATEGORY_NAME_MAX_LENGTH = 50;

// メモの最大文字数（DB の memo VARCHAR(255) に合わせる）
export const MEMO_MAX_LENGTH = 255;

// パスワードの最小文字数
export const PASSWORD_MIN_LENGTH = 8;

// メールアドレスの形式（@ の前は英数字と . _ % + -、@ の後ろは example.com のように . で区切った形）
export const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/;

// 日付（YYYY-MM-DD）の形式
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// 月（YYYY-MM）の形式
export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

// 金額の下限（予算・支出は1円以上、予備費は0円以上）
export const ENTRY_AMOUNT_MIN = 1;
export const RESERVE_AMOUNT_MIN = 0;

// 金額が min 円以上の整数か
export function isValidAmount(value: unknown, min: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min;
}

// 金額が正しくないときのメッセージ
export function getAmountErrorMessage(min: number) {
  return `金額は${min}円以上の整数で入力してください。`;
}

// 入力欄の文字列を金額の数値にする（未入力は NaN にして、isValidAmount で NG にする）
export function parseAmountText(text: string) {
  return text.trim() === '' ? NaN : Number(text);
}
