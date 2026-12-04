// 明細の種類（予算・支出）ごとの設定（種類の名前や API のパスはここだけで定義する）
// ・label：画面やメッセージに使う名前
// ・apiPath：API のパス（/api/budgets など。更新・削除は `${apiPath}/${id}`）
export const ENTRY_TYPES = {
  budget: { label: '予算', apiPath: '/api/budgets' },
  expense: { label: '支出', apiPath: '/api/expenses' },
} as const;

// 明細の種類（'budget' | 'expense'）
export type EntryType = keyof typeof ENTRY_TYPES;
