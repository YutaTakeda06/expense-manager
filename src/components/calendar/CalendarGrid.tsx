'use client';

import type { DailyTotal } from '@/lib/shared/calendarSummary';
import { Wallet } from 'lucide-react';
import { cardStyle } from '@/lib/shared/styles';

type CalendarGridProps = {
  year: number;
  month: number;
  holidays: Record<string, string>;
  selectedDate: string | null;
  dailyTotals: Record<string, DailyTotal>;
  onSelectDate: (date: string) => void;
};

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
    // lg以上では残りの高さいっぱいに広げ、最大の6週分で行を等分する（マスの大きさを月によらず一定にする）
    // 5週以下の月は存在する週だけ描画し、残りの行は何も表示しない
    // ※空白部分に枠線が伸びないよう、外枠ではなく各マスに右・下の線を付けている（右端の列は付けない）
    <div className={`${cardStyle} overflow-hidden lg:flex lg:flex-1 lg:min-h-0 lg:flex-col`}>
      <div className="grid grid-cols-7 lg:grid-rows-[auto_repeat(6,minmax(0,1fr))] lg:flex-1 lg:min-h-0">
        {/* 曜日 */}
        {['日', '月', '火', '水', '木', '金', '土'].map((day, index) => (
          <div
            key={day}
            className={`bg-gray-50 py-2 text-center text-sm font-bold border-b border-gray-200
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
                  className={`min-h-24 lg:min-h-0 p-2 border-b border-gray-200 ${
                    dayIndex === 6 ? '' : 'border-r'
                  }`}
                />
              );
            }

            // 日付をYYYY-MM-DD形式に変換
            const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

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
                className={`min-h-24 lg:min-h-0 overflow-hidden p-2 border-b border-gray-200 cursor-pointer transition hover:bg-gray-50
                ${dayIndex === 6 ? '' : 'border-r'}
                ${isSelected ? 'bg-blue-50 ring-2 ring-inset ring-blue-500' : ''}
              `}
              >
                {/* 日付 */}
                <span
                  className={`
                  ${isToday ? 'bg-blue-600 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold' : ''}
                  ${!isToday && isRed ? 'text-red-500' : ''}
                  ${!isToday && dayIndex === 6 && !holidayName ? 'text-blue-500' : ''}
                `}
                >
                  {day}
                </span>

                {/* 予算・支出 */}
                <div className="mt-1 text-xs space-y-0.5 text-right">
                  {dailyTotal?.budget > 0 && (
                    <p className="text-blue-600">{dailyTotal.budget.toLocaleString()}円</p>
                  )}

                  {dailyTotal?.expense > 0 && (
                    <div className="flex items-center justify-end gap-1">
                      {/* 予備費からの支出がある日はアイコンを表示 */}
                      {dailyTotal.hasReserveExpense && (
                        <Wallet size={14} className="text-red-500" />
                      )}

                      <p className="text-red-500">{dailyTotal.expense.toLocaleString()}円</p>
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
