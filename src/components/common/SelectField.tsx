import type { SelectHTMLAttributes } from 'react';
import FormField from '@/components/common/FormField';
import { inputStyle } from '@/lib/shared/styles';

// 選択肢1つ分（value は送る値、label は画面に表示する文字）
export type SelectOption = {
  value: string;
  label: string;
};

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> & {
  label: string;
  name: string; // id にも同じ値を使う（ラベルとセレクトボックスを結び付けるため）
  options: SelectOption[];
};

// ラベル付きのセレクトボックス（value・onChange などの属性はそのまま select に渡す）
export default function SelectField({ label, name, options, ...selectProps }: SelectFieldProps) {
  return (
    <FormField label={label} htmlFor={name}>
      <select {...selectProps} id={name} name={name} className={inputStyle}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
