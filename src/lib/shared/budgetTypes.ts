// 支出元の種類（種類を追加・変更するときはここだけを直す）
// ・label：選択肢に表示する名前
// ・note：明細で支出の後ろに付ける補足（通常予算は何も付けない）
export const BUDGET_TYPES = {
  normal: { label: '通常予算', note: '' },
  reserve: { label: '予備費', note: '※予備費' },
} as const;

// 支出元（'normal' | 'reserve'）
export type BudgetType = keyof typeof BUDGET_TYPES;

// 未指定のときの支出元
export const DEFAULT_BUDGET_TYPE: BudgetType = 'normal';

// 支出元の一覧（BUDGET_TYPES の順）
export const BUDGET_TYPE_KEYS = Object.keys(BUDGET_TYPES) as BudgetType[];

// セレクトボックスの選択肢
export const BUDGET_TYPE_OPTIONS = BUDGET_TYPE_KEYS.map((type) => ({
  value: type,
  label: BUDGET_TYPES[type].label,
}));

// 支出元として正しい値か
export function isBudgetType(value: unknown): value is BudgetType {
  return typeof value === 'string' && Object.hasOwn(BUDGET_TYPES, value);
}
