import type { BudgetType } from '@/lib/shared/budgetTypes';

// 種類の定義は lib/shared にあり、ここからも読み込めるようにしている
export type { BudgetType } from '@/lib/shared/budgetTypes';
export type { EntryType } from '@/lib/shared/entryTypes';

// 予算・支出の入力フォームで入力された値
export type EntryFormValues = {
  categoryId: number | null; // カテゴリなしの場合は null
  amount: number;
  memo: string;
  budgetType: BudgetType; // 支出のときだけ使う
};
