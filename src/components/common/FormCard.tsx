import type { LucideIcon } from 'lucide-react';
import { cardStyle } from '@/lib/shared/styles';

type FormCardProps = {
  icon: LucideIcon; // 見出しの上に表示するアイコン
  title: string;
  description?: string; // 見出しの下の説明文
  children: React.ReactNode;
};

// ページ内フォームの共通の外枠（アイコン付きの見出し＋白いカード）
export default function FormCard({ icon: Icon, title, description, children }: FormCardProps) {
  return (
    <div className={`w-full p-8 ${cardStyle}`}>
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Icon size={24} />
        </div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {children}
    </div>
  );
}
