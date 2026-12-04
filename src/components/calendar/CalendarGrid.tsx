'use client';

import type { DailyTotal } from '@/lib/shared/calendarSummary';
import { Wallet } from 'lucide-react';
import { formatNumber, toDateKey } from '@/lib/shared/format';
import { cardStyle } from '@/lib/shared/styles';

type CalendarGridProps = {
  year: number;
  month: number;
  holidays: Record<string, string>;
  selectedDate: string | null;
  dailyTotals: Record<string, DailyTotal>;
  onSelectDate: (date: string) => void;
};

// マスの中の金額（スマホ（sm 未満）はマスが狭いので「円」を付けずに数字だけ表示する）
function Yen({ amount }: { amount: number }) {
  return (
    <>
      {formatNumber(amount)}
      <span className="max-sm:hidden">円</span>
    </>
  );
}

export default function CalendarGrid({
  year,
  month,
  holidays,
  selectedDate,
  dailyTotals,
  onSelectDate,
}: CalendarGridProps) {
  // 今日の日付
  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1;
  const todayDate = today.getDate();

  // 月初の曜日
  const firstDay = new Date(year, month - 1, 1).getDay();

  // 月末の日付
  const lastDate = new Date(year, month, 0).getDate();

  // カレンダーに表示する日付の配列（最終週の月末以降は空のマスで埋める）
  const usedCells = firstDay + lastDate;
  const days = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: lastDate }, (_, i) => i + 1),
    ...Array((7 - (usedCells % 7)) % 7).fill(null),
  ];

  // 週単位に分割
  const weeks = [];

  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    // 白いカードの中にカレンダーを置く
    // xl（1280px）以上では残りの高さいっぱいに広げ、最大の6週分で行を等分する（マスの大きさを月によらず一定にする）
    // 5週以下の月は存在する週だけ描画し、残りの行は何も表示しない
    // ※空白部分に枠線が伸びないよう、外枠ではなく各マスに右・下の線を付けている（右端の列は付けない）
    // スマホ（sm 未満）はページの左右の余白（12px）を打ち消して画面の端まで広げ、
    // カードの角丸・左右の枠線・影を外す（max-sm: は sm 未満だけに効くので、cardStyle を確実に上書きできる）
    <div
      className={`${cardStyle} -mx-3 max-sm:rounded-none max-sm:border-x-0 max-sm:shadow-none sm:mx-0 overflow-hidden xl:flex xl:flex-1 xl:min-h-0 xl:flex-col`}
    >
      <div className="grid grid-cols-7 xl:grid-rows-[auto_repeat(6,minmax(0,1fr))] xl:flex-1 xl:min-h-0">
        {/* 曜日 */}
        {['日', '月', '火', '水', '木', '金', '土'].map((day, index) => (
          <div
            key={day}
            className={`bg-gray-50 py-2 max-sm:py-1 text-center text-sm 2xl:text-base font-bold border-b border-gray-200
              ${index === 0 ? 'text-red-500' : ''}
              ${index === 6 ? 'text-blue-500' : ''}
            `}
          >
            {day}
          </div>
        ))}

        {/* 日付 */}
        {weeks.map((week, weekIndex) =>
          week.map((day, dayIndex) => {
            if (day === null) {
              return (
                <div
                  key={`${weekIndex}-${dayIndex}`}
                  className={`min-h-24 max-sm:min-h-14 xl:min-h-0 p-2 max-sm:p-1 border-b border-gray-200 ${
                    dayIndex === 6 ? '' : 'border-r'
                  }`}
                />
              );
            }

            // 日付をYYYY-MM-DD形式に変換
            const dateKey = toDateKey(year, month, day);

            // 祝日名
            const holidayName = holidays[dateKey];

            // 今日かどうか
            const isToday = year === todayYear && month === todayMonth && day === todayDate;

            // 選択中の日付かどうか
            const isSelected = selectedDate === dateKey;

            // 日曜日または祝日かどうか
            const isRed = dayIndex === 0 || !!holidayName;

            // 日付ごとの予算・支出
            const dailyTotal = dailyTotals[dateKey];

            return (
              <div
                key={`${weekIndex}-${dayIndex}`}
                onClick={() => onSelectDate(dateKey)}
                className={`min-h-24 max-sm:min-h-14 xl:min-h-0 overflow-hidden p-2 max-sm:p-1 border-b border-gray-200 cursor-pointer transition hover:bg-gray-50
                ${dayIndex === 6 ? '' : 'border-r'}
                ${isSelected ? 'bg-blue-50 ring-2 ring-inset ring-blue-500' : ''}
              `}
              >
                {/* 日付 */}
                {/* ※どの日も同じ大きさの丸い枠（高さ24px）で表示し、今日は枠に色を付けるだけにする */}
                {/*   （今日だけ枠を大きくすると、そのマスだけ中身が高くなって金額がはみ出すため） */}
                {/* ※2xl（幅1536px）以上はマスが大きいので、枠と文字を1段階大きくする（全日共通） */}
                {/* ※スマホ（sm 未満）はマスの高さを詰めるため、枠と文字を1段階小さくする */}
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-6 w-6 max-sm:h-5 max-sm:w-5 2xl:h-8 2xl:w-8 items-center justify-center rounded-full text-sm max-sm:text-xs 2xl:text-base
                    ${isToday ? 'bg-blue-600 text-white font-bold' : ''}
                    ${!isToday && isRed ? 'text-red-500' : ''}
                    ${!isToday && dayIndex === 6 && !holidayName ? 'text-blue-500' : ''}
                  `}
                  >
                    {day}
                  </span>

                  {/* 予備費からの支出がある日のアイコン（スマホ（sm 未満）だけ、日付の右に表示） */}
                  {/* ※スマホはマスが狭く、金額の横に並べると桁が増えたときにアイコンが押しつぶされるため。 */}
                  {/*   日付の行の空いている所に置き、マスの高さを増やさないようにする */}
                  {dailyTotal?.hasReserveExpense && (
                    <Wallet size={12} className="mt-1 shrink-0 text-red-500 sm:hidden" />
                  )}
                </div>

                {/* 予算・支出 */}
                {/* ※2xl（幅1536px）以上は文字・アイコンを1段階大きくする */}
                {/* ※スマホ（sm 未満）はマスが狭いので 10px にし、行の高さも詰める */}
                <div className="text-xs max-sm:text-[10px] max-sm:leading-3 2xl:text-sm space-y-0.5 2xl:space-y-1 text-right">
                  {dailyTotal?.budget > 0 && (
                    <p className="text-blue-600">
                      <Yen amount={dailyTotal.budget} />
                    </p>
                  )}

                  {dailyTotal?.expense > 0 && (
                    <div className="flex items-center justify-end gap-1">
                      {/* 予備費からの支出がある日はアイコンを表示（スマホでは日付の右に表示するので隠す） */}
                      {dailyTotal.hasReserveExpense && (
                        <Wallet size={14} className="text-red-500 max-sm:hidden 2xl:size-4" />
                      )}

                      <p className="text-red-500">
                        <Yen amount={dailyTotal.expense} />
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
