export type Budget = {
    id: number;
    date: string;
    amount: number;
    categoryId?: number | null; // カテゴリなしの場合は null（DB の NULL）
    memo?: string;
};