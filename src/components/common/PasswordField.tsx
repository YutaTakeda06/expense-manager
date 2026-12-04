'use client';

import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import TextField from '@/components/common/TextField';

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, 'type' | 'endSlot'>;

// パスワードの入力欄（右端の目のアイコンを押すと、入力した文字の表示・非表示を切り替える）
// ※入力欄ごとに切り替える（確認用の欄は別々に表示できる）
export default function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const label = isVisible ? 'パスワードを隠す' : 'パスワードを表示する';

  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      endSlot={
        <button
          type="button" // フォームを送信しないボタン
          onClick={() => setIsVisible((prev) => !prev)}
          aria-label={label}
          aria-pressed={isVisible}
          title={label}
          className="flex rounded-md p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
}
