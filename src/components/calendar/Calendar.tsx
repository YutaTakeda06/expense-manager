"use client";

import { useState } from "react";
import CalendarGrid from "@/components/calendar/CalendarGrid";
import BudgetExpenseSummary from "@/components/calendar/BudgetExpenseSummary";
import DailyEntryList from "@/components/calendar/DailyEntryList";
import EntryModal from "@/components/calendar/EntryModal";
import ReserveBudgetModal from "@/components/calendar/ReserveBudgetModal";

import DataLoadStatus from "@/components/common/DataLoadStatus";
import { useFetchExpenseData } from "@/hooks/useFetchExpenseData";
import { useHolidays } from "@/hooks/useHolidays";
import { secondaryButtonStyle } from "@/lib/formStyles";
import {
  calcDailyTotals,
  calcMonthlySummary,
  toMonthKey,
} from "@/lib/calendarSummary";
import {
  createEntry,
  deleteEntry,
  saveReserveBudget,
  updateEntry,
} from "@/lib/expenseApi";
import type { Budget } from "@/types/budget";
import type { Expense } from "@/types/expense";
import type { EntryFormValues, EntryType } from "@/types/entry";

// 予算・支出フォームの表示状態
type EntryModalState = {
  type: EntryType;
  // 編集対象（null の場合は新規追加）
  editingItem: Budget | Expense | null;
};

export default function Calendar() {
  // カテゴリ・予算・支出・予備費データ（画面を開いたときに API から取得）
  const {
    isLoading,
    loadError,
    categories,
    budgetList,
    setBudgetList,
    expenseList,
    setExpenseList,
    reserveBudgetValues,
    setReserveBudgetValues,
  } = useFetchExpenseData();
  // 表示する年月を管理
  const [currentDate, setCurrentDate] = useState(new Date());
  // 選択中の日付を管理
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  // 予備費フォームの表示状態
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  // 予算・支出フォームの表示状態（null の場合は閉じている）
  const [entryModal, setEntryModal] = useState<EntryModalState | null>(null);

  // 表示する年月を取得
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const currentMonth = toMonthKey(year, month);

  // 表示中の年の祝日
  const holidays = useHolidays(year);

  // 日付ごとの集計・表示月の集計
  const dailyTotals = calcDailyTotals(budgetList, expenseList);
  const monthlySummary = calcMonthlySummary(
    budgetList,
    expenseList,
    currentMonth,
    reserveBudgetValues[currentMonth] ?? 0
  );

  // 選択した日付の予算・支出
  const selectedBudgets = budgetList.filter(
    (budget) => budget.date === selectedDate
  );
  const selectedExpenses = expenseList.filter(
    (expense) => expense.date === selectedDate
  );

  // 前月へ移動
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  // 翌月へ移動
  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  // 予備費を保存（DB に保存してから画面に反映）
  const handleSaveReserveBudget = async (amount: number) => {
    try {
      await saveReserveBudget(currentMonth, amount);
    } catch (error) {
      alert(error instanceof Error ? error.message : "保存に失敗しました。");
      return;
    }

    setReserveBudgetValues((prev) => ({
      ...prev,
      [currentMonth]: amount,
    }));
    setIsReserveModalOpen(false);
  };

  // 予算・支出を追加・更新（DB に保存してから画面に反映）
  const handleSaveEntry = async (values: EntryFormValues) => {
    if (!entryModal || !selectedDate) return;

    const { type, editingItem } = entryModal;
    const { categoryId, amount, memo, budgetType } = values;
    const date = selectedDate;

    // 追加の場合は DB で採番された ID を使う
    let id: number;
    try {
      if (editingItem) {
        await updateEntry(type, editingItem.id, date, values);
        id = editingItem.id;
      } else {
        id = await createEntry(type, date, values);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "保存に失敗しました。");
      return;
    }

    if (type === "budget") {
      const budget: Budget = { id, date, amount, categoryId, memo };
      setBudgetList((prev) =>
        editingItem
          ? prev.map((item) => (item.id === id ? budget : item))
          : [...prev, budget]
      );
    } else {
      const expense: Expense = { id, date, amount, categoryId, memo, budgetType };
      setExpenseList((prev) =>
        editingItem
          ? prev.map((item) => (item.id === id ? expense : item))
          : [...prev, expense]
      );
    }

    setEntryModal(null);
  };

  // 予算・支出を削除（DB から削除してから画面に反映）
  const handleDeleteEntry = async () => {
    if (!entryModal?.editingItem) return;

    if (!confirm("このデータを削除してもよろしいですか？")) {
      return;
    }

    const { type, editingItem } = entryModal;

    try {
      await deleteEntry(type, editingItem.id);
    } catch (error) {
      alert(error instanceof Error ? error.message : "削除に失敗しました。");
      return;
    }

    if (type === "budget") {
      setBudgetList((prev) =>
        prev.filter((budget) => budget.id !== editingItem.id)
      );
    } else {
      setExpenseList((prev) =>
        prev.filter((expense) => expense.id !== editingItem.id)
      );
    }

    setEntryModal(null);
  };

  // API からの読み込み中・失敗時
  if (isLoading || loadError) {
    return <DataLoadStatus isLoading={isLoading} loadError={loadError} />;
  }

  return (
    // lg以上：左に月間合計・カレンダー、右に明細の2列（画面の高さに収める）
    // lg未満：従来どおり縦に並べてスクロール
    <div className="w-full h-full flex flex-col gap-6 lg:flex-row">

      {/* 予備費の設定フォーム */}
      {isReserveModalOpen && (
        <ReserveBudgetModal
          year={year}
          month={month}
          initialAmount={monthlySummary.reserveBudget}
          onSave={handleSaveReserveBudget}
          onClose={() => setIsReserveModalOpen(false)}
        />
      )}

      {/* 予算・支出の追加・編集フォーム */}
      {entryModal && selectedDate && (
        <EntryModal
          entryType={entryModal.type}
          date={selectedDate}
          editingItem={entryModal.editingItem}
          categories={categories}
          onSave={handleSaveEntry}
          onDelete={handleDeleteEntry}
          onClose={() => setEntryModal(null)}
        />
      )}

      {/* 左列：月間合計・年月切り替え・カレンダー */}
      <div className="flex flex-col min-w-0 lg:flex-1 lg:min-h-0">

        {/* 月間合計 */}
        <BudgetExpenseSummary
          summary={monthlySummary}
          onOpenReserveModal={() => setIsReserveModalOpen(true)}
        />

        {/* 年月・月切り替え */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handlePrevMonth}
            className={secondaryButtonStyle}
          >
            前月
          </button>

          <h2 className="text-2xl font-bold">
            {year}年{month}月
          </h2>

          <button
            onClick={handleNextMonth}
            className={secondaryButtonStyle}
          >
            翌月
          </button>
        </div>

        {/* カレンダー */}
        <CalendarGrid
          year={year}
          month={month}
          holidays={holidays}
          selectedDate={selectedDate}
          dailyTotals={dailyTotals}
          onSelectDate={setSelectedDate}
        />
      </div>

      {/* 右列：選択した日付の明細（多い場合はこの欄の中だけスクロール） */}
      <div className="lg:w-80 xl:w-96 lg:shrink-0 lg:min-h-0 lg:overflow-y-auto">
        <DailyEntryList
          selectedDate={selectedDate}
          selectedBudgets={selectedBudgets}
          selectedExpenses={selectedExpenses}
          categories={categories}
          onOpenEntryModal={(type) => setEntryModal({ type, editingItem: null })}
          onOpenEditModal={(type, item) =>
            setEntryModal({ type, editingItem: item })
          }
        />
      </div>
    </div>
  );
}
