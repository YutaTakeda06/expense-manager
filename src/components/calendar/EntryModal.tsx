"use client";

import { useState } from "react";
import Modal from "@/components/common/Modal";
import type { Budget } from "@/types/budget";
import type { Category } from "@/types/category";
import type { Expense } from "@/types/expense";
import type { BudgetType, EntryFormValues, EntryType } from "@/types/entry";

type EntryModalProps = {
  entryType: EntryType;
  date: string;
  // 編集する予算・支出（null の場合は新規追加）
  editingItem: Budget | Expense | null;
  categories: Category[];
  onSave: (values: EntryFormValues) => Promise<void>;
  onDelete: () => Promise<void>;
  onClose: () => void;
};

// 予算・支出の追加・編集フォーム
// ※開くたびに作り直される前提で、入力中の値はこのコンポーネントの中で持つ
export default function EntryModal({
  entryType,
  date,
  editingItem,
  categories,
  onSave,
  onDelete,
  onClose,
}: EntryModalProps) {
  const isEditing = editingItem !== null;

  // 入力フォームの値（編集時は編集対象の値で初期化）
  const [categoryId, setCategoryId] = useState(
    editingItem?.categoryId != null ? String(editingItem.categoryId) : ""
  );
  const [amount, setAmount] = useState(
    editingItem ? String(editingItem.amount) : ""
  );
  const [memo, setMemo] = useState(editingItem?.memo ?? "");
  const [budgetType, setBudgetType] = useState<BudgetType>(
    editingItem && "budgetType" in editingItem
      ? editingItem.budgetType
      : "normal"
  );

  // 保存・削除の処理中か（二重送信を防ぐ）
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 保存ボタン
  const handleSave = async () => {
    const amountValue = Number(amount);

    // 入力チェック（金額は1円以上の整数）
    if (amount.trim() === "" || !Number.isInteger(amountValue) || amountValue <= 0) {
      alert("1円以上の整数で金額を入力してください。");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        // カテゴリ（予算・支出とも任意。未選択なら null）
        categoryId: categoryId === "" ? null : Number(categoryId),
        amount: amountValue,
        memo: memo.trim(),
        budgetType,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 削除ボタン
  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await onDelete();
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeLabel = entryType === "budget" ? "予算" : "支出";

  return (
    <Modal title={`${typeLabel}の${isEditing ? "編集" : "追加"}`}>
      <p className="text-base mb-4">{date}</p>

      {/* カテゴリ */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          カテゴリ（任意）
        </label>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full border rounded-lg p-3"
        >
          <option value="">カテゴリなし</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.categoryName}
            </option>
          ))}
        </select>
      </div>

      {/* 金額 */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">金額</label>

        <input
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full border rounded-lg p-3"
          placeholder="金額を入力してください"
        />
      </div>

      {/* 支出の場合のみ表示 */}
      {entryType === "expense" && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">支出元</label>

          <select
            value={budgetType}
            onChange={(e) => setBudgetType(e.target.value as BudgetType)}
            className="w-full border rounded-lg p-3"
          >
            <option value="normal">通常予算</option>
            <option value="reserve">予備費</option>
          </select>
        </div>
      )}

      {/* メモ */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">メモ（任意）</label>

        <input
          type="text"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          className="w-full border rounded-lg p-3"
          placeholder="メモを入力してください"
        />
      </div>

      {/* ボタン */}
      <div className="flex justify-between items-center mt-6">
        {/* 編集時のみ削除ボタンを表示 */}
        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting}
            className="px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
          >
            削除する
          </button>
        )}

        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-100"
          >
            キャンセル
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "保存中..." : isEditing ? "更新する" : "追加する"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
