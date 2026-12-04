'use client';

import { useState } from 'react';
import SideMenu from '@/components/layout/SideMenu';

// サイドメニューとページ部分を並べる共通の枠
export default function AppShell({ children }: { children: React.ReactNode }) {
  // この値が変わると key が変わり、ページ部分が作り直される
  // （表示中の画面のメニューを押したとき、他の画面から移動してきたときと同じ初期状態にするため）
  const [resetKey, setResetKey] = useState(0);

  const handleResetPage = () => {
    setResetKey((prev) => prev + 1);
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex flex-1">
      <SideMenu onResetPage={handleResetPage} />
      {/* 背景を薄いグレーにして、白いカードを浮き上がらせる */}
      {/* ※スマホでは画面下にメニュー（高さ約56px）が重なるので、その分の余白を下に空ける */}
      <div key={resetKey} className="flex-1 min-w-0 bg-gray-50 pb-16 md:pb-0">
        {children}
      </div>
    </div>
  );
}
