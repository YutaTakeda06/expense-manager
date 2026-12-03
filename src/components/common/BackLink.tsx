import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

// 前の画面に戻るリンク（矢印アイコン付き）
export default function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 transition hover:text-blue-600"
    >
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
