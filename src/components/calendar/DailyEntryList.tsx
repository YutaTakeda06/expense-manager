
"use client";

import type { Budget } from "@/types/budget";
import type { Expense } from "@/types/expense";
import type { Category } from "@/types/category";
import type { EntryType } from "@/types/entry";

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
  return (
    <>
    {/* 選択した日付の明細 */}
    <div>
        <h3 className="text-lg font-bold mb-3">
          {selectedDate
            ? `${selectedDate} の明細`
            : "日付を選択してください"}
        </h3>

      {selectedDate && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">

          {/* 予算 */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-blue-600">
                予算
              </h4>

              <button
                type="button"
                onClick={() => onOpenEntryModal("budget")}
                className="text-sm text-blue-600 border border-blue-600 rounded-lg px-3 py-1 hover:bg-blue-50"
              >
                ＋追加
              </button>
            </div>

            {selectedBudgets.length > 0 ? (
              <div className="space-y-2">
                {selectedBudgets.map((budget) => (
                  <button
                    type="button"
                    key={budget.id}
                    onClick={() => onOpenEditModal("budget", budget)}
                    className="w-full flex justify-between text-sm text-left hover:bg-gray-100 rounded p-1"
                  >
                    <div>
                      <p>
                        {/* カテゴリなしの予算は「未分類」と表示 */}
                        {categories.find(
                          (category) => category.id === budget.categoryId
                        )?.categoryName ?? "未分類"}
                        {budget.memo && (
                          <>（{budget.memo}）</>
                        )}
                      </p>
                    </div>

                    <span className="text-blue-600 font-bold">
                      {budget.amount.toLocaleString()}円
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                予算データはありません。
              </p>
            )}
          </div>

          {/* 支出 */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-red-500">
                支出
              </h4>

              <button
                type="button"
                onClick={() => onOpenEntryModal("expense")}
                className="text-sm text-red-500 border border-red-500 rounded-lg px-3 py-1 hover:bg-red-50"
              >
                ＋追加
              </button>
            </div>

            {selectedExpenses.length > 0 ? (
              <div className="space-y-2">
                {selectedExpenses.map((expense) => (
                  <button
                    type="button"
                    key={expense.id}
                    onClick={() => onOpenEditModal("expense", expense)}
                    className="w-full flex justify-between text-sm text-left hover:bg-gray-100 rounded p-1"
                  >
                    <div>
                      <p>
                        {/* カテゴリなしの支出は「未分類」と表示 */}
                        {categories.find(
                          (category) => category.id === expense.categoryId
                        )?.categoryName ?? "未分類"}
                        {expense.memo && (
                          <>（{expense.memo}）</>
                        )}
                        {expense.budgetType === "reserve" && (
                          <>※予備費</>
                        )}
                      </p>
                    </div>

                    <span className="text-red-500 font-bold">
                      {expense.amount.toLocaleString()}円
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                支出データはありません。
              </p>
            )}
          </div>

        </div>
      )}
    </div>
    </>
  );
}
