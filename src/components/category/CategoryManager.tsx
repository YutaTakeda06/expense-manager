'use client';

import { useState } from 'react';
import DataLoadStatus from '@/components/common/DataLoadStatus';
import FormError from '@/components/common/FormError';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import {
  combineLoadStatus,
  useBudgets,
  useCategories,
  useExpenses,
} from '@/hooks/useFetchExpenseData';
import { CATEGORY_NAME_MAX_LENGTH } from '@/lib/shared/validationRules';
import { cardStyle, inputStyle, pageTitleStyle, primaryButtonStyle } from '@/lib/shared/styles';
import { getErrorMessage, isNotFoundError } from '@/lib/client/apiClient';
import { createCategory, deleteCategory, updateCategory } from '@/lib/client/expenseApi';
import { removeById, upsertById } from '@/lib/shared/listUtils';

export default function CategoryManager() {
  // カテゴリと、使用件数を数えるための予算・支出を API から取得（予備費は使わないので取得しない）
  const categoryData = useCategories();
  const budgetData = useBudgets();
  const expenseData = useExpenses();
  const { isLoading, loadError, reload } = combineLoadStatus(categoryData, budgetData, expenseData);
  const { data: categories, setData: setCategories } = categoryData;
  const budgetList = budgetData.data;
  const expenseList = expenseData.data;

  // 追加フォームの入力値
  const [newName, setNewName] = useState('');
  // 編集中のカテゴリID（nullの場合は編集していない）
  const [editingId, setEditingId] = useState<number | null>(null);
  // 編集フォームの入力値
  const [editingName, setEditingName] = useState('');

  // カテゴリ名の入力チェック（問題があればエラーメッセージを返す）
  const validateName = (name: string, ignoreId?: number) => {
    if (name === '') {
      return 'カテゴリ名を入力してください。';
    }

    const isDuplicate = categories.some(
      (category) => category.categoryName === name && category.id !== ignoreId,
    );

    if (isDuplicate) {
      return '同じ名前のカテゴリが既に存在します。';
    }

    return null;
  };

  // カテゴリを使用している予算・支出の件数
  const getUsageCount = (categoryId: number) =>
    budgetList.filter((budget) => budget.categoryId === categoryId).length +
    expenseList.filter((expense) => expense.categoryId === categoryId).length;

  // API の呼び出し（処理中はボタンを押せなくする）
  // 入力チェック・API のエラーは errorMessage に入れて、画面上部の FormError に表示する
  const { isSubmitting, errorMessage, setErrorMessage, run } = useAsyncAction();

  // 更新・削除しようとしたカテゴリが既に無かった（404）場合
  // （別のタブなどで削除済み）は、一覧から取り除いて理由を表示する
  const handleNotFound = (id: number) => (error: unknown) => {
    if (!isNotFoundError(error)) return;

    setCategories((prev) => removeById(prev, id));
    if (editingId === id) handleCancelEdit();
    setErrorMessage(
      `${getErrorMessage(error)}別の画面などで削除された可能性があるため、一覧から取り除きました。`,
    );
  };

  // カテゴリを追加（DB に保存してから画面に反映）
  const handleAdd = async () => {
    const name = newName.trim();
    const error = validateName(name);

    if (error) {
      setErrorMessage(error);
      return;
    }

    let newId = 0;
    const ok = await run(async () => {
      newId = await createCategory(name);
    });
    if (!ok) return;

    setCategories((prev) => upsertById(prev, { id: newId, categoryName: name }));
    setNewName('');
  };

  // 編集を開始
  const handleStartEdit = (id: number, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  // 編集をキャンセル
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setErrorMessage('');
  };

  // 編集内容を保存（DB に保存してから画面に反映）
  const handleSaveEdit = async () => {
    if (editingId === null) return;

    const name = editingName.trim();
    const error = validateName(name, editingId);

    if (error) {
      setErrorMessage(error);
      return;
    }

    const ok = await run(() => updateCategory(editingId, name), {
      onError: handleNotFound(editingId),
    });
    if (!ok) return;

    setCategories((prev) => upsertById(prev, { id: editingId, categoryName: name }));
    handleCancelEdit();
  };

  // カテゴリを削除（DB から削除してから画面に反映）
  const handleDelete = async (id: number, name: string) => {
    const usageCount = getUsageCount(id);

    // 使用中のカテゴリは削除できないようにする
    if (usageCount > 0) {
      setErrorMessage(
        `「${name}」は予算・支出で ${usageCount} 件使用されているため削除できません。先に予算・支出のカテゴリを変更してください。`,
      );
      return;
    }

    if (!confirm(`「${name}」を削除してもよろしいですか？`)) {
      return;
    }

    const ok = await run(() => deleteCategory(id), { onError: handleNotFound(id) });
    if (!ok) return;

    setCategories((prev) => removeById(prev, id));

    if (editingId === id) {
      handleCancelEdit();
    }
  };

  // API からの読み込み中・失敗時
  if (isLoading || loadError) {
    return <DataLoadStatus isLoading={isLoading} loadError={loadError} onRetry={reload} />;
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h1 className={pageTitleStyle}>カテゴリ管理</h1>

      {/* 入力チェック・追加・更新・削除のエラー */}
      <FormError message={errorMessage} />

      {/* 追加フォーム */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAdd();
        }}
        className={`${cardStyle} mb-6 flex gap-2 p-4`}
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className={`flex-1 ${inputStyle}`}
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          placeholder="新しいカテゴリ名を入力してください"
        />

        <button type="submit" disabled={isSubmitting} className={primaryButtonStyle}>
          追加する
        </button>
      </form>

      {/* カテゴリ一覧 */}
      {categories.length > 0 ? (
        <ul className={`${cardStyle} divide-y divide-gray-100`}>
          {categories.map((category) => {
            const usageCount = getUsageCount(category.id);

            return (
              <li key={category.id} className="flex items-center gap-2 px-4 py-3">
                {editingId === category.id ? (
                  // 編集中
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveEdit();
                    }}
                    className="flex flex-1 items-center gap-2"
                  >
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className={`flex-1 ${inputStyle}`}
                      maxLength={CATEGORY_NAME_MAX_LENGTH}
                      autoFocus
                    />

                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-1 border rounded-lg hover:bg-gray-100"
                    >
                      キャンセル
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      保存
                    </button>
                  </form>
                ) : (
                  // 通常表示
                  <>
                    <span className="flex-1">{category.categoryName}</span>

                    <span className="text-sm text-gray-400">使用中 {usageCount} 件</span>

                    <button
                      type="button"
                      onClick={() => handleStartEdit(category.id, category.categoryName)}
                      className="px-3 py-1 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      編集
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(category.id, category.categoryName)}
                      disabled={isSubmitting}
                      className="px-3 py-1 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                    >
                      削除
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">カテゴリが登録されていません。</p>
      )}
    </div>
  );
}
