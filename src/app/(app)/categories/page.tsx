import type { Metadata } from 'next';
import CategoryManager from '@/components/category/CategoryManager';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: 'カテゴリ管理' };

export default function CategoriesPage() {
  return (
    <main className="p-6">
      <CategoryManager />
    </main>
  );
}
