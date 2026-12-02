
"use client";

import { Wallet } from "lucide-react";
import type { MonthlySummary } from "@/lib/calendarSummary";

type BudgetExpenseSummaryProps = {
  // 表示月の集計結果
  summary: MonthlySummary;
  onOpenReserveModal: () => void;
};

export default function BudgetExpenseSummary({
  summary,
  onOpenReserveModal,
}: BudgetExpenseSummaryProps) {
  const {
    totalBudget,
    budget,
    expense,
    normalExpense,
    reserveExpense,
    normalRemainingBudget,
    reserveRemainingBudget,
    reserveBudget,
  } = summary;

  return (
    <>
      {/* 月間合計 */}
      <div className="mb-4 space-y-4">

        {/* 1段目 */}
        <div className="grid grid-cols-2 gap-4">

          {/* 予算合計 */}
          <div className="p-4 border rounded-lg text-center">
            <p className="text-sm text-gray-500">
              予算合計（予備費含む）
            </p>
            <p className="text-xl font-bold text-blue-600">
              {totalBudget.toLocaleString()}円
            </p>
          </div>

          {/* 支出合計 */}
          <div className="p-4 border rounded-lg text-center">
            <p className="text-sm text-gray-500">
              支出合計
            </p>
            <p className="text-xl font-bold text-red-500">
              {expense.toLocaleString()}円
            </p>
          </div>
        </div>

        {/* 2段目 */}
        <div className="grid grid-cols-2 gap-4">

          {/* 通常予算残額 */}
          <div className="p-4 border rounded-lg text-center">
            <p className="text-sm text-gray-500">
              通常予算残額
            </p>

            <p
              className={`text-xl font-bold ${
                normalRemainingBudget < 0 ? "text-red-500" : "text-blue-600"
              }`}
            >
              {normalRemainingBudget.toLocaleString()}円
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {budget.toLocaleString()}円 − {normalExpense.toLocaleString()}円
            </p>
          </div>

          {/* 予備費残高 */}
          <button
            type="button"
            onClick={onOpenReserveModal}
            className="p-4 border rounded-lg text-center hover:bg-gray-100 transition"
          >
            <div className="flex items-center justify-center gap-1 text-gray-500">
              <Wallet size={16} />
              <p className="text-sm">
                予備費残高（クリックして編集）
              </p>
            </div>

            <p
              className={`text-xl font-bold ${
                reserveRemainingBudget < 0 ? "text-red-500" : "text-green-600"
              }`}
            >
              {reserveRemainingBudget.toLocaleString()}円
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {reserveBudget.toLocaleString()}円 − {reserveExpense.toLocaleString()}円
            </p>
          </button>

        </div>
      </div>
    </>
  );
}
