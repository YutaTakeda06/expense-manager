import type { Metadata } from 'next';
import Calendar from '@/components/calendar/Calendar';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: 'カレンダー' };

export default function CalendarPage() {
  return (
    // xl（1280px）以上では画面の高さに固定（低すぎる画面では 640px を下限にしてスクロール）
    // スマホ（sm 未満）は左右の余白を 12px にして、カレンダーを広く使う
    <main className="px-3 py-4 sm:p-6 xl:h-screen xl:min-h-160">
      <Calendar />
    </main>
  );
}
