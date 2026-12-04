'use client';

import { useMemo, useRef, useState } from 'react';
import CalendarGrid from '@/components/calendar/CalendarGrid';
import BudgetExpenseSummary from '@/components/calendar/BudgetExpenseSummary';
import DailyEntryList from '@/components/calendar/DailyEntryList';
import EntryModal from '@/components/calendar/EntryModal';
import ReserveBudgetModal from '@/components/calendar/ReserveBudgetModal';

import DataLoadStatus from '@/components/common/DataLoadStatus';
import FormError from '@/components/common/FormError';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { useFetchExpenseData } from '@/hooks/useFetchExpenseData';
import { useHolidays } from '@/hooks/useHolidays';
import { secondaryButtonStyle } from '@/lib/shared/styles';
import { calcDailyTotals, calcMonthlySummary } from '@/lib/shared/calendarSummary';
import { toMonthKey } from '@/lib/shared/format';
import { removeById, upsertById } from '@/lib/shared/listUtils';
import { getErrorMessage, isNotFoundError } from '@/lib/client/apiClient';
import { createEntry, deleteEntry, saveReserveBudget, updateEntry } from '@/lib/client/expenseApi';
import type { Budget } from '@/types/budget';
import type { Expense } from '@/types/expense';
import type { EntryFormValues, EntryType } from '@/types/entry';

// 予算・支出フォームの表示状態
type EntryModalState = {
  type: EntryType;
  // 編集対象（null の場合は新規追加）
  editingItem: Budget | Expense | null;
};

// 明細をカレンダーの右に並べる画面幅（Tailwind の xl と同じ 1280px）
const XL_MEDIA_QUERY = '(min-width: 80rem)';

export default function Calendar() {
  // 表示する年月を管理
  const [currentDate, setCurrentDate] = useState(new Date());

  // 表示する年月を取得
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const currentMonth = toMonthKey(year, month);

  // カテゴリ・予算・支出・予備費データ（予算・支出は表示中の月の分だけ。月を切り替えると取得し直す）
  const {
    isLoading,
    isFetching,
    loadError,
    reload,
    categories,
    budgetList,
    setBudgetList,
    expenseList,
    setExpenseList,
    reserveBudgetValues,
    setReserveBudgetValues,
  } = useFetchExpenseData(currentMonth);
  // 選択中の日付を管理
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  // 年月・月切り替えの欄（1280px 未満で日付を選んだときに、ここが画面の上端に来るようにスクロールする）
  const monthHeaderRef = useRef<HTMLDivElement>(null);
  // 予備費フォームの表示状態
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  // 予算・支出フォームの表示状態（null の場合は閉じている）
  const [entryModal, setEntryModal] = useState<EntryModalState | null>(null);
  // 保存・削除の API 呼び出し（処理中はモーダルのボタンを押せなくし、失敗したらモーダル内に表示）
  const { isSubmitting, errorMessage, clearError, run } = useAsyncAction();
  // 画面上部に出すお知らせ（編集しようとしたデータが既に削除されていた場合など）
  const [notice, setNotice] = useState('');

  // 表示中の年の祝日（取得できなかった場合は祝日なしで表示し、その旨を知らせる）
  const { holidays, hasError: hasHolidayError } = useHolidays(year);

  // 日付ごとの集計・表示月の集計
  // ※モーダルの開閉や日付の選択では数え直さないよう、元のデータが変わったときだけ計算する
  const reserveBudget = reserveBudgetValues[currentMonth] ?? 0;
  const dailyTotals = useMemo(
    () => calcDailyTotals(budgetList, expenseList),
    [budgetList, expenseList],
  );
  const monthlySummary = useMemo(
    () => calcMonthlySummary(budgetList, expenseList, currentMonth, reserveBudget),
    [budgetList, expenseList, currentMonth, reserveBudget],
  );

  // 選択した日付の予算・支出
  const selectedBudgets = useMemo(
    () => budgetList.filter((budget) => budget.date === selectedDate),
    [budgetList, selectedDate],
  );
  const selectedExpenses = useMemo(
    () => expenseList.filter((expense) => expense.date === selectedDate),
    [expenseList, selectedDate],
  );

  // 表示する月を変える（選択中の日付は別の月のため解除する。データはその月の分を取得し直す）
  const changeMonth = (date: Date) => {
    setCurrentDate(date);
    setSelectedDate(null);
  };

  // 前月へ移動
  const handlePrevMonth = () => {
    changeMonth(new Date(year, month - 2, 1));
  };

  // 翌月へ移動
  const handleNextMonth = () => {
    changeMonth(new Date(year, month, 1));
  };

  // 日付を選ぶ
  // 1280px 未満は明細がカレンダーの下にあり、日付を押しても画面が変わらないように見えるため、
  // 年月・月切り替えが画面の上端に来るまで自動でスクロールする（2列で並べている xl 以上はそのまま）
  // ※明細の欄を基準にすると、明細の量によってスクロールできる量が変わり止まる位置がずれるため、
  //   明細の量に左右されない年月の欄を基準にする（その下にカレンダー・明細が続けて見える）
  const handleSelectDate = (date: string) => {
    setSelectedDate(date);

    if (!window.matchMedia(XL_MEDIA_QUERY).matches) {
      monthHeaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // 予算・支出フォームを開く（前回のエラー・お知らせは消す）
  const openEntryModal = (state: EntryModalState) => {
    clearError();
    setNotice('');
    setEntryModal(state);
  };

  // 予備費フォームを開く（前回のエラー・お知らせは消す）
  const openReserveModal = () => {
    clearError();
    setNotice('');
    setIsReserveModalOpen(true);
  };

  // 予算・支出を一覧から取り除く
  const removeEntryFromList = (type: EntryType, id: number) => {
    if (type === 'budget') {
      setBudgetList((prev) => removeById(prev, id));
    } else {
      setExpenseList((prev) => removeById(prev, id));
    }
  };

  // 編集・削除しようとしたデータが既に無かった（404）場合
  // （別のタブなどで削除済み）は、一覧から取り除いてフォームを閉じ、お知らせを出す
  const handleEntryNotFound = (type: EntryType, id: number) => (error: unknown) => {
    if (!isNotFoundError(error)) return;

    removeEntryFromList(type, id);
    setEntryModal(null);
    setNotice(
      `${getErrorMessage(error)}別の画面などで削除された可能性があるため、一覧から取り除きました。`,
    );
  };

  // 予備費を保存（DB に保存してから画面に反映）
  const handleSaveReserveBudget = async (amount: number) => {
    const ok = await run(() => saveReserveBudget(currentMonth, amount));
    if (!ok) return;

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
    let id = editingItem?.id ?? 0;
    const ok = await run(
      async () => {
        if (editingItem) {
          await updateEntry(type, editingItem.id, date, values);
        } else {
          id = await createEntry(type, date, values);
        }
      },
      { onError: editingItem ? handleEntryNotFound(type, editingItem.id) : undefined },
    );
    if (!ok) return;

    // 一覧に追加（編集時は同じ id のデータを置き換え）
    const entry: Budget = { id, date, amount, categoryId, memo };
    if (type === 'budget') {
      setBudgetList((prev) => upsertById(prev, entry));
    } else {
      setExpenseList((prev) => upsertById(prev, { ...entry, budgetType }));
    }

    setEntryModal(null);
  };

  // 予算・支出を削除（DB から削除してから画面に反映）
  const handleDeleteEntry = async () => {
    if (!entryModal?.editingItem) return;

    if (!confirm('このデータを削除してもよろしいですか？')) {
      return;
    }

    const { type, editingItem } = entryModal;

    const ok = await run(() => deleteEntry(type, editingItem.id), {
      onError: handleEntryNotFound(type, editingItem.id),
    });
    if (!ok) return;

    removeEntryFromList(type, editingItem.id);
    setEntryModal(null);
  };

  // 月を切り替えて取得し直している間は、前の表示を薄くする
  const fetchingStyle = `transition-opacity ${isFetching ? 'opacity-50' : ''}`;

  // API からの読み込み中・失敗時
  if (isLoading || loadError) {
    return <DataLoadStatus isLoading={isLoading} loadError={loadError} onRetry={reload} />;
  }

  return (
    // xl（1280px）以上：左に月間合計・カレンダー、右に明細の2列（画面の高さに収める）
    // 1280px 未満：明細をカレンダーの下に並べてスクロール（2列だとカレンダーが窮屈になるため）
    <div className="w-full h-full flex flex-col gap-6 xl:flex-row">
      {/* 予備費の設定フォーム */}
      {isReserveModalOpen && (
        <ReserveBudgetModal
          year={year}
          month={month}
          initialAmount={monthlySummary.reserveBudget}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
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
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
          onSave={handleSaveEntry}
          onDelete={handleDeleteEntry}
          onClose={() => setEntryModal(null)}
        />
      )}

      {/* 左列：月間合計・年月切り替え・カレンダー */}
      <div
        className={`flex flex-col min-w-0 xl:flex-1 xl:min-h-0 ${fetchingStyle}`}
        aria-busy={isFetching}
      >
        {/* お知らせ（データが既に削除されていた場合など） */}
        <FormError message={notice} />

        {/* 月間合計 */}
        <BudgetExpenseSummary summary={monthlySummary} onOpenReserveModal={openReserveModal} />

        {/* 年月・月切り替え */}
        {/* ※scroll-mt-3：自動スクロールしたときに画面の上端にぴったり付かないよう少し余白を空ける */}
        <div ref={monthHeaderRef} className="flex items-center justify-between mb-4 scroll-mt-3">
          <button onClick={handlePrevMonth} className={secondaryButtonStyle}>
            前月
          </button>

          <div className="text-center">
            <h2 className="text-2xl font-bold">
              {year}年{month}月
            </h2>
            {hasHolidayError && (
              <p className="text-xs text-gray-500">
                祝日を取得できなかったため、祝日は表示していません。
              </p>
            )}
          </div>

          <button onClick={handleNextMonth} className={secondaryButtonStyle}>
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
          onSelectDate={handleSelectDate}
        />
      </div>

      {/* 右列：選択した日付の明細（多い場合はこの欄の中だけスクロール） */}
      <div
        className={`xl:w-80 2xl:w-96 xl:shrink-0 xl:min-h-0 xl:overflow-y-auto ${fetchingStyle}`}
        aria-busy={isFetching}
      >
        <DailyEntryList
          selectedDate={selectedDate}
          selectedBudgets={selectedBudgets}
          selectedExpenses={selectedExpenses}
          categories={categories}
          onOpenEntryModal={(type) => openEntryModal({ type, editingItem: null })}
          onOpenEditModal={(type, item) => openEntryModal({ type, editingItem: item })}
        />
      </div>
    </div>
  );
}
