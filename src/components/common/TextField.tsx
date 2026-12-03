import type { InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { fieldStyle, inputStyle, labelStyle } from '@/lib/shared/styles';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string; // id にも同じ値を使う（ラベルと入力欄を結び付けるため）
  icon: LucideIcon; // 入力欄の左に表示するアイコン
};

// ラベル＋アイコン付きの入力欄（type・required などの属性はそのまま input に渡す）
export default function TextField({ label, name, icon: Icon, ...inputProps }: TextFieldProps) {
  return (
    <div className={fieldStyle}>
      <label htmlFor={name} className={labelStyle}>
        {label}
      </label>
      {/* group：入力欄にフォーカスしたときにアイコンの色も変える */}
      <div className="group relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition group-focus-within:text-blue-500"
        />
        <input id={name} name={name} className={`${inputStyle} pl-10`} {...inputProps} />
      </div>
    </div>
  );
}
