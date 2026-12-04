import { primaryButtonStyle } from '@/lib/shared/styles';

type SubmitButtonProps = {
  label: string; // ボタンの表示名
  isSubmitting: boolean; // 送信中はボタンを押せなくして「送信中...」と表示する
};

// フォームの送信ボタン（横幅いっぱい）
export default function SubmitButton({ label, isSubmitting }: SubmitButtonProps) {
  return (
    <button type="submit" disabled={isSubmitting} className={`mt-2 w-full ${primaryButtonStyle}`}>
      {isSubmitting ? '送信中...' : label}
    </button>
  );
}
