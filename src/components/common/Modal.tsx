'use client';

type ModalProps = {
  title: string;
  children: React.ReactNode;
};

// モーダルの共通の外枠（黒い半透明の背景＋白い箱）
// 表示・非表示は呼び出し側で切り替える
export default function Modal({ title, children }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="mb-2 text-xl font-bold text-gray-900">{title}</h3>
        {children}
      </div>
    </div>
  );
}
