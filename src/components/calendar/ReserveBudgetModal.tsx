"use client";

import { useState } from "react";
import Modal from "@/components/common/Modal";
import {
  inputStyle,
  labelStyle,
  primaryButtonStyle,
  secondaryButtonStyle,
} from "@/lib/formStyles";

type ReserveBudgetModalProps = {
  year: number;
  month: number;
  // 現在の予備費（入力欄の初期値）
  initialAmount: number;
  onSave: (amount: number) => Promise<void>;
  onClose: () => void;
};

// 予備費の設定フォーム
// ※開くたびに作り直される前提で、入力中の値はこのコンポーネントの中で持つ
export default function ReserveBudgetModal({
  year,
  month,
  initialAmount,
  onSave,
  onClose,
}: ReserveBudgetModalProps) {
  const [input, setInput] = useState(String(initialAmount));

  // 保存の処理中か（二重送信を防ぐ）
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 保存ボタン
  const handleSave = async () => {
    const amount = Number(input);

    // 未入力・不正な値をチェック（0円以上の整数）
    if (input.trim() === "" || !Number.isInteger(amount) || amount < 0) {
      alert("0円以上の整数で金額を入力してください。");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(amount);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={`${year}年${month}月の予備費を設定`}>
      <div className="mt-4 mb-4">
        <label className={labelStyle}>予備費の金額</label>
        <input
          type="number"
          min="0"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="金額を入力"
          className={inputStyle}
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className={secondaryButtonStyle}
        >
          キャンセル
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSubmitting}
          className={primaryButtonStyle}
        >
          {isSubmitting ? "保存中..." : "保存"}
        </button>
      </div>
    </Modal>
  );
}
