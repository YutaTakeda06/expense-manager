// 明細の種類（予算 or 支出）
export type EntryType = "budget" | "expense";

// 支出元（通常予算 or 予備費）
export type BudgetType = "normal" | "reserve";

// 予算・支出の入力フォームで入力された値
export type EntryFormValues = {
  categoryId: number | null; // カテゴリなしの場合は null
  amount: number;
  memo: string;
  budgetType: BudgetType; // 支出のときだけ使う
};
