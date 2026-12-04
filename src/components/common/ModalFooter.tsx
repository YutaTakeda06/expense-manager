import { primaryButtonStyle, secondaryButtonStyle } from '@/lib/shared/styles';

type ModalFooterProps = {
  submitLabel: string; // 保存ボタンの表示名
  isSubmitting: boolean; // 保存中はボタンを押せなくして「保存中...」と表示する
  onSubmit: () => void;
  onCancel: () => void;
  children?: React.ReactNode; // 左側に置くボタン（削除など。任意）
};

// モーダル下部のボタン列（左：任意のボタン、右：キャンセル・保存）
export default function ModalFooter({
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
  children,
}: ModalFooterProps) {
  return (
    <div className="mt-6 flex items-center justify-between">
      {children}

      <div className="ml-auto flex gap-2">
        <button type="button" onClick={onCancel} className={secondaryButtonStyle}>
          キャンセル
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className={primaryButtonStyle}
        >
          {isSubmitting ? '保存中...' : submitLabel}
        </button>
      </div>
    </div>
  );
}
