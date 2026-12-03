import { CircleAlert } from 'lucide-react';

// フォームのエラーメッセージ（メッセージが空なら何も表示しない）
export default function FormError({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <CircleAlert size={18} className="mt-0.5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
