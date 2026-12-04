import type { InputHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import FormField from '@/components/common/FormField';
import { inputStyle } from '@/lib/shared/styles';

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
  label: string;
  name: string; // id にも同じ値を使う（ラベルと入力欄を結び付けるため）
  icon?: LucideIcon; // 入力欄の左に表示するアイコン（任意）
  endSlot?: ReactNode; // 入力欄の右端に置く要素（パスワードの表示切り替えボタンなど。任意）
};

// ラベル付きの入力欄（type・value・required などの属性はそのまま input に渡す）
export default function TextField({
  label,
  name,
  icon: Icon,
  endSlot,
  ...inputProps
}: TextFieldProps) {
  // アイコン・右端の要素と文字が重ならないよう、その分の余白を空ける
  const paddingStyle = `${Icon ? 'pl-10' : ''} ${endSlot ? 'pr-11' : ''}`;

  return (
    <FormField label={label} htmlFor={name}>
      {/* group：入力欄にフォーカスしたときにアイコンの色も変える */}
      <div className="group relative">
        {Icon && (
          <Icon
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition group-focus-within:text-blue-500"
          />
        )}
        <input {...inputProps} id={name} name={name} className={`${inputStyle} ${paddingStyle}`} />
        {endSlot && <div className="absolute right-2 top-1/2 -translate-y-1/2">{endSlot}</div>}
      </div>
    </FormField>
  );
}
