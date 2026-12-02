import type { BudgetType } from "@/types/entry";

export type Expense = {
    id: number;
    date: string;
    amount: number;
    categoryId?: number | null; // カテゴリなしの場合は null（DB の NULL）
    budgetType: BudgetType;
    memo?: string;
};