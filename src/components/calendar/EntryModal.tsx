'use client';

import { useState } from 'react';
import Link from 'next/link';
import FormError from '@/components/common/FormError';
import Modal from '@/components/common/Modal';
import ModalFooter from '@/components/common/ModalFooter';
import SelectField from '@/components/common/SelectField';
import TextField from '@/components/common/TextField';
import { BUDGET_TYPE_OPTIONS, DEFAULT_BUDGET_TYPE } from '@/lib/shared/budgetTypes';
import { ENTRY_TYPES } from '@/lib/shared/entryTypes';
import { dangerButtonStyle, linkStyle } from '@/lib/shared/styles';
import {
  ENTRY_AMOUNT_MIN,
  getAmountErrorMessage,
  isValidAmount,
  MEMO_MAX_LENGTH,
  parseAmountText,
} from '@/lib/shared/validationRules';
import type { Budget } from '@/types/budget';
import type { Category } from '@/types/category';
import type { Expense } from '@/types/expense';
import type { BudgetType, EntryFormValues, EntryType } from '@/types/entry';

type EntryModalProps = {
  entryType: EntryType;
  date: string;
  // 編集する予算・支出（null の場合は新規追加）
  editingItem: Budget | Expense | null;
  categories: Category[];
  isSubmitting: boolean; // 保存・削除の処理中か（ボタンの二重押しを防ぐ）
  errorMessage: string; // 保存・削除に失敗したときのメッセージ（親から受け取る）
  onSave: (values: EntryFormValues) => void;
  onDelete: () => void;
  onClose: () => void;
};

// 予算・支出の追加・編集フォーム
// ※開くたびに作り直される前提で、入力中の値はこのコンポーネントの中で持つ
export default function EntryModal({
  entryType,
  date,
  editingItem,
  categories,
  isSubmitting,
  errorMessage,
  onSave,
  onDelete,
  onClose,
}: EntryModalProps) {
  const isEditing = editingItem !== null;

  // 入力フォームの値（編集時は編集対象の値で初期化）
  const [categoryId, setCategoryId] = useState(
    editingItem?.categoryId != null ? String(editingItem.categoryId) : '',
  );
  const initialAmount = editingItem ? String(editingItem.amount) : '';
  const initialMemo = editingItem?.memo ?? '';
  const [amount, setAmount] = useState(initialAmount);
  const [memo, setMemo] = useState(initialMemo);
  const [budgetType, setBudgetType] = useState<BudgetType>(
    editingItem && 'budgetType' in editingItem ? editingItem.budgetType : DEFAULT_BUDGET_TYPE,
  );

  // 入力チェックのエラーメッセージ
  const [validationError, setValidationError] = useState('');

  // カテゴリの選択肢（先頭は「カテゴリなし」）
  const categoryOptions = [
    { value: '', label: 'カテゴリなし' },
    ...categories.map((category) => ({
      value: String(category.id),
      label: category.categoryName,
    })),
  ];

  // カテゴリ管理へのリンク（画面を移ると入力中の内容は消えるため、金額・メモを入力していたら確認する）
  const handleNavigateToCategories = (e: { preventDefault: () => void }) => {
    const hasUnsavedInput = amount !== initialAmount || memo !== initialMemo;

    if (hasUnsavedInput && !confirm('入力中の内容は保存されません。カテゴリ管理に移動しますか？')) {
      e.preventDefault();
    }
  };

  // 保存ボタン
  const handleSave = () => {
    const amountValue = parseAmountText(amount);

    // 入力チェック（金額は1円以上の整数）
    if (!isValidAmount(amountValue, ENTRY_AMOUNT_MIN)) {
      setValidationError(getAmountErrorMessage(ENTRY_AMOUNT_MIN));
      return;
    }
    setValidationError('');

    onSave({
      // カテゴリ（予算・支出とも任意。未選択なら null）
      categoryId: categoryId === '' ? null : Number(categoryId),
      amount: amountValue,
      memo: memo.trim(),
      budgetType,
    });
  };

  const typeLabel = ENTRY_TYPES[entryType].label;

  return (
    <Modal title={`${typeLabel}の${isEditing ? '編集' : '追加'}`}>
      <p className="text-base mb-4">{date}</p>

      {/* 入力チェックのエラーを優先して表示し、無ければ保存・削除の失敗を表示 */}
      <FormError message={validationError || errorMessage} />

      <SelectField
        label="カテゴリ（任意）"
        name="categoryId"
        options={categoryOptions}
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        labelEnd={
          <Link
            href="/categories"
            onNavigate={handleNavigateToCategories}
            className={`text-sm ${linkStyle}`}
          >
            カテゴリを管理
          </Link>
        }
      />

      <TextField
        label="金額"
        name="amount"
        type="number"
        min={ENTRY_AMOUNT_MIN}
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="金額を入力してください"
      />

      {/* 支出の場合のみ表示 */}
      {entryType === 'expense' && (
        <SelectField
          label="支出元"
          name="budgetType"
          options={BUDGET_TYPE_OPTIONS}
          value={budgetType}
          onChange={(e) => setBudgetType(e.target.value as BudgetType)}
        />
      )}

      <TextField
        label="メモ（任意）"
        name="memo"
        type="text"
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
        maxLength={MEMO_MAX_LENGTH}
        placeholder="メモを入力してください"
      />

      <ModalFooter
        submitLabel={isEditing ? '更新する' : '追加する'}
        isSubmitting={isSubmitting}
        onSubmit={handleSave}
        onCancel={onClose}
      >
        {/* 編集時のみ削除ボタンを表示 */}
        {isEditing && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isSubmitting}
            className={dangerButtonStyle}
          >
            削除する
          </button>
        )}
      </ModalFooter>
    </Modal>
  );
}
