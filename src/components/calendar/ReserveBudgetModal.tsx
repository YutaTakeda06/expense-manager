'use client';

import { useState } from 'react';
import FormError from '@/components/common/FormError';
import Modal from '@/components/common/Modal';
import ModalFooter from '@/components/common/ModalFooter';
import TextField from '@/components/common/TextField';
import {
  getAmountErrorMessage,
  isValidAmount,
  parseAmountText,
  RESERVE_AMOUNT_MIN,
} from '@/lib/shared/validationRules';

type ReserveBudgetModalProps = {
  year: number;
  month: number;
  // 現在の予備費（入力欄の初期値）
  initialAmount: number;
  isSubmitting: boolean; // 保存の処理中か（ボタンの二重押しを防ぐ）
  errorMessage: string; // 保存に失敗したときのメッセージ（親から受け取る）
  onSave: (amount: number) => void;
  onClose: () => void;
};

// 予備費の設定フォーム
// ※開くたびに作り直される前提で、入力中の値はこのコンポーネントの中で持つ
export default function ReserveBudgetModal({
  year,
  month,
  initialAmount,
  isSubmitting,
  errorMessage,
  onSave,
  onClose,
}: ReserveBudgetModalProps) {
  const [input, setInput] = useState(String(initialAmount));
  // 入力チェックのエラーメッセージ
  const [validationError, setValidationError] = useState('');

  // 保存ボタン
  const handleSave = () => {
    const amount = parseAmountText(input);

    // 未入力・不正な値をチェック（0円以上の整数）
    if (!isValidAmount(amount, RESERVE_AMOUNT_MIN)) {
      setValidationError(getAmountErrorMessage(RESERVE_AMOUNT_MIN));
      return;
    }
    setValidationError('');

    onSave(amount);
  };

  return (
    <Modal title={`${year}年${month}月の予備費を設定`}>
      <div className="mt-4">
        {/* 入力チェックのエラーを優先して表示し、無ければ保存の失敗を表示 */}
        <FormError message={validationError || errorMessage} />

        <TextField
          label="予備費の金額"
          name="reserveAmount"
          type="number"
          min={RESERVE_AMOUNT_MIN}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="金額を入力"
        />
      </div>

      <ModalFooter
        submitLabel="保存"
        isSubmitting={isSubmitting}
        onSubmit={handleSave}
        onCancel={onClose}
      />
    </Modal>
  );
}
