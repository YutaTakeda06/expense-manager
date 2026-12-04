'use client';

import { useMemo } from 'react';
import type { Budget } from '@/types/budget';
import type { Expense } from '@/types/expense';
import type { Category } from '@/types/category';
import type { EntryType } from '@/types/entry';
import { formatYen } from '@/lib/shared/format';
import { BUDGET_TYPES } from '@/lib/shared/budgetTypes';
import { ENTRY_TYPES } from '@/lib/shared/entryTypes';
import { cardStyle, entryColorStyles } from '@/lib/shared/styles';

type DailyEntryListProps = {
  selectedDate: string | null;
  selectedBudgets: Budget[];
  selectedExpenses: Expense[];
  categories: Category[];
  onOpenEntryModal: (type: EntryType) => void;
  onOpenEditModal: (type: EntryType, item: Budget | Expense) => void;
};

export default function DailyEntryList({
  selectedDate,
  selectedBudgets,
  selectedExpenses,
  categories,
  onOpenEntryModal,
  onOpenEditModal,
}: DailyEntryListProps) {
  // カテゴリID → カテゴリ名の対応表（明細1件ごとに一覧を探さず、すぐ引けるようにする）
  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.categoryName])),
    [categories],
  );

  // カテゴリ名（カテゴリなし・見つからない場合は「ー」と表示）
  const getCategoryName = (categoryId?: number | null) =>
    (categoryId != null && categoryNames.get(categoryId)) || 'ー';

  return (
    // 選択した日付の明細
    <div>
      <h3 className="text-lg font-bold mb-3">
        {selectedDate ? `${selectedDate} の明細` : '日付を選択してください'}
      </h3>

      {selectedDate && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <EntrySection
            type="budget"
            items={selectedBudgets}
            getLabel={(budget) => getCategoryName(budget.categoryId)}
            onAdd={() => onOpenEntryModal('budget')}
            onEdit={(budget) => onOpenEditModal('budget', budget)}
          />

          <EntrySection
            type="expense"
            items={selectedExpenses}
            getLabel={(expense) => getCategoryName(expense.categoryId)}
            getNote={(expense) => BUDGET_TYPES[expense.budgetType].note}
            onAdd={() => onOpenEntryModal('expense')}
            onEdit={(expense) => onOpenEditModal('expense', expense)}
          />
        </div>
      )}
    </div>
  );
}

type EntrySectionProps<T extends Budget> = {
  type: EntryType; // 見出し・色・データがないときの表示は種類から決める
  items: T[];
  getLabel: (item: T) => string; // 明細1件の表示名（メモは自動で後ろに付ける）
  getNote?: (item: T) => string; // メモのさらに後ろに付ける補足（任意）
  onAdd: () => void;
  onEdit: (item: T) => void;
};

// 予算・支出それぞれの明細（見出し＋追加ボタン＋一覧）
function EntrySection<T extends Budget>({
  type,
  items,
  getLabel,
  getNote,
  onAdd,
  onEdit,
}: EntrySectionProps<T>) {
  const { label } = ENTRY_TYPES[type];
  const colors = entryColorStyles[type];

  return (
    <div className={`${cardStyle} p-4`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className={`font-bold ${colors.text}`}>{label}</h4>

        <button
          type="button"
          onClick={onAdd}
          className={`text-sm border rounded-lg px-3 py-1 ${colors.outlineButton}`}
        >
          ＋追加
        </button>
      </div>

      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => onEdit(item)}
              className="w-full flex justify-between gap-2 text-sm text-left hover:bg-gray-100 rounded p-1"
            >
              {/* カテゴリ名・メモ（長い場合はこちらを折り返す。min-w-0 で金額の幅を奪わないようにする） */}
              <p className="min-w-0 wrap-break-word">
                {getLabel(item)}
                {item.memo && <>（{item.memo}）</>}
                {getNote?.(item)}
              </p>

              {/* 金額（縮めず・折り返さない。7桁＋「円」でも1行で表示する） */}
              <span className={`shrink-0 whitespace-nowrap tabular-nums font-bold ${colors.text}`}>
                {formatYen(item.amount)}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-400">{label}データはありません。</p>
      )}
    </div>
  );
}
