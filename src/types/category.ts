export type Category = {
  id: number;
  categoryName: string;
};

// 予算・支出で使われている件数付きのカテゴリ（カテゴリ管理で使う）
export type CategoryWithUsage = Category & {
  usageCount: number;
};
