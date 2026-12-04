import { fieldStyle, labelStyle } from '@/lib/shared/styles';

type FormFieldProps = {
  label: string;
  htmlFor: string; // ラベルと結び付ける入力欄の id
  children: React.ReactNode; // 入力欄（input・select など）
};

// 入力項目1つ分の外枠（ラベル＋入力欄）。TextField・SelectField の土台
export default function FormField({ label, htmlFor, children }: FormFieldProps) {
  return (
    <div className={fieldStyle}>
      <label htmlFor={htmlFor} className={labelStyle}>
        {label}
      </label>
      {children}
    </div>
  );
}
