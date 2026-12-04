'use client';

import { Pencil, Wallet } from 'lucide-react';
import type { MonthlySummary } from '@/lib/shared/calendarSummary';
import { formatYen } from '@/lib/shared/format';
import { cardStyle, clickableCardStyle } from '@/lib/shared/styles';

type BudgetExpenseSummaryProps = {
  // 表示月の集計結果
  summary: MonthlySummary;
  onOpenReserveModal: () => void;
};

// カード1枚の中身（見出し・金額・補足）の文字のスタイル
// ※lg 以上では4枚を横1列に並べるため、1枚の幅が狭くても収まる大きさにしている
const labelStyle = 'text-xs text-gray-500';
const amountStyle = 'text-lg font-bold whitespace-nowrap';
const detailStyle = 'mt-0.5 text-xs text-gray-400';

// 金額がマイナスなら赤、それ以外は指定の色
const amountColor = (amount: number, color: string) => (amount < 0 ? 'text-red-500' : color);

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
    // 月間合計（lg 以上は横1列の4枚、それより狭い画面は2枚ずつ2段）
    // ※カレンダーに高さを回すため、広い画面では1段にまとめている
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {/* 予算合計 */}
      <div className={`${cardStyle} p-3 text-center`}>
        <p className={labelStyle}>予算合計</p>
        <p className={`${amountStyle} text-blue-600`}>{formatYen(totalBudget)}</p>
        <p className={detailStyle}>うち予備費 {formatYen(reserveBudget)}</p>
      </div>

      {/* 支出合計 */}
      <div className={`${cardStyle} p-3 text-center`}>
        <p className={labelStyle}>支出合計</p>
        <p className={`${amountStyle} text-red-500`}>{formatYen(expense)}</p>
        <p className={detailStyle}>うち予備費 {formatYen(reserveExpense)}</p>
      </div>

      {/* 通常予算残額 */}
      <div className={`${cardStyle} p-3 text-center`}>
        <p className={labelStyle}>通常予算残額</p>
        <p className={`${amountStyle} ${amountColor(normalRemainingBudget, 'text-blue-600')}`}>
          {formatYen(normalRemainingBudget)}
        </p>
        <p className={detailStyle}>
          {formatYen(budget)} − {formatYen(normalExpense)}
        </p>
      </div>

      {/* 予備費残高（押すと予備費の設定フォームを開く） */}
      <button
        type="button"
        onClick={onOpenReserveModal}
        title="クリックして予備費を設定"
        className={`${clickableCardStyle} p-3 text-center`}
      >
        <span className={`flex items-center justify-center gap-1 ${labelStyle}`}>
          <Wallet size={14} />
          予備費残高
          <Pencil size={12} aria-label="（クリックして編集）" />
        </span>
        <span
          className={`block ${amountStyle} ${amountColor(reserveRemainingBudget, 'text-green-600')}`}
        >
          {formatYen(reserveRemainingBudget)}
        </span>
        <span className={`block ${detailStyle}`}>
          {formatYen(reserveBudget)} − {formatYen(reserveExpense)}
        </span>
      </button>
    </div>
  );
}
