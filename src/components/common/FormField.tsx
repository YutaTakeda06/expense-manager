import { fieldStyle, labelStyle } from '@/lib/shared/styles';

type FormFieldProps = {
  label: string;
  htmlFor: string; // ラベルと結び付ける入力欄の id
  labelEnd?: React.ReactNode; // ラベルの行の右端に置くもの（リンクなど。任意）
  children: React.ReactNode; // 入力欄（input・select など）
};

// 入力項目1つ分の外枠（ラベル＋入力欄）。TextField・SelectField の土台
export default function FormField({ label, htmlFor, labelEnd, children }: FormFieldProps) {
  return (
    <div className={fieldStyle}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className={labelStyle}>
          {label}
        </label>
        {labelEnd}
      </div>
      {children}
    </div>
  );
}
