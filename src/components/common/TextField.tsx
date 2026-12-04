import type { InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import FormField from '@/components/common/FormField';
import { inputStyle } from '@/lib/shared/styles';

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
  label: string;
  name: string; // id にも同じ値を使う（ラベルと入力欄を結び付けるため）
  icon?: LucideIcon; // 入力欄の左に表示するアイコン（任意）
};

// ラベル付きの入力欄（type・value・required などの属性はそのまま input に渡す）
export default function TextField({ label, name, icon: Icon, ...inputProps }: TextFieldProps) {
  const input = (
    <input
      {...inputProps}
      id={name}
      name={name}
      className={Icon ? `${inputStyle} pl-10` : inputStyle}
    />
  );

  return (
    <FormField label={label} htmlFor={name}>
      {Icon ? (
        // group：入力欄にフォーカスしたときにアイコンの色も変える
        <div className="group relative">
          <Icon
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition group-focus-within:text-blue-500"
          />
          {input}
        </div>
      ) : (
        input
      )}
    </FormField>
  );
}
