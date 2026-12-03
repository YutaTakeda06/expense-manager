import Calendar from '@/components/calendar/Calendar';

export default function CalendarPage() {
  return (
    // lg以上では画面の高さに固定（低すぎる画面では 640px を下限にしてスクロール）
    <main className="p-6 lg:h-screen lg:min-h-160">
      <Calendar />
    </main>
  );
}
