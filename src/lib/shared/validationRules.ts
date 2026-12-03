// 入力値のルール（画面の入力欄と API の入力チェックの両方で使う）

// カテゴリ名の最大文字数（DB の category_name VARCHAR(50) に合わせる）
export const CATEGORY_NAME_MAX_LENGTH = 50;

// メモの最大文字数（DB の memo VARCHAR(255) に合わせる）
export const MEMO_MAX_LENGTH = 255;

// パスワードの最小文字数
export const PASSWORD_MIN_LENGTH = 8;

// メールアドレスの形式（使える記号は . と @ のみとする）
export const EMAIL_PATTERN = /^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+$/;
