import type { Metadata } from 'next';
import Calendar from '@/components/calendar/Calendar';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: 'カレンダー' };

export default function CalendarPage() {
  return (
    // lg以上では画面の高さに固定（低すぎる画面では 640px を下限にしてスクロール）
    <main className="p-6 lg:h-screen lg:min-h-160">
      <Calendar />
    </main>
  );
}
