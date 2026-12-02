"use client";

import { useState } from "react";
import DataLoadStatus from "@/components/common/DataLoadStatus";
import { useFetchExpenseData } from "@/hooks/useFetchExpenseData";
import { CATEGORY_NAME_MAX_LENGTH } from "@/lib/categoryRequest";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/lib/expenseApi";

export default function CategoryManager() {
  const {
    isLoading,
    loadError,
    categories,
    setCategories,
    budgetList,
    expenseList,
  } = useFetchExpenseData();

  // 追加フォームの入力値
  const [newName, setNewName] = useState("");
  // 編集中のカテゴリID（nullの場合は編集していない）
  const [editingId, setEditingId] = useState<number | null>(null);
  // 編集フォームの入力値
  const [editingName, setEditingName] = useState("");

  // カテゴリ名の入力チェック（問題があればエラーメッセージを返す）
  const validateName = (name: string, ignoreId?: number) => {
    if (name === "") {
      return "カテゴリ名を入力してください。";
    }

    const isDuplicate = categories.some(
      (category) => category.categoryName === name && category.id !== ignoreId
    );

    if (isDuplicate) {
      return "同じ名前のカテゴリが既に存在します。";
    }

    return null;
  };

  // カテゴリを使用している予算・支出の件数
  const getUsageCount = (categoryId: number) =>
    budgetList.filter((budget) => budget.categoryId === categoryId).length +
    expenseList.filter((expense) => expense.categoryId === categoryId).length;

  // API を呼んでいる間は true（ボタンの二重押しを防ぐ）
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API を呼ぶ共通処理（失敗したらメッセージを表示して false を返す）
  const callApi = async (apiCall: () => Promise<void>) => {
    setIsSubmitting(true);
    try {
      await apiCall();
      return true;
    } catch (error) {
      alert(error instanceof Error ? error.message : "保存に失敗しました。");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // カテゴリを追加（DB に保存してから画面に反映）
  const handleAdd = async () => {
    const name = newName.trim();
    const error = validateName(name);

    if (error) {
      alert(error);
      return;
    }

    let newId = 0;
    const ok = await callApi(async () => {
      newId = await createCategory(name);
    });
    if (!ok) return;

    setCategories((prev) => [...prev, { id: newId, categoryName: name }]);
    setNewName("");
  };

  // 編集を開始
  const handleStartEdit = (id: number, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  // 編集をキャンセル
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  // 編集内容を保存（DB に保存してから画面に反映）
  const handleSaveEdit = async () => {
    if (editingId === null) return;

    const name = editingName.trim();
    const error = validateName(name, editingId);

    if (error) {
      alert(error);
      return;
    }

    const ok = await callApi(() => updateCategory(editingId, name));
    if (!ok) return;

    setCategories((prev) =>
      prev.map((category) =>
        category.id === editingId
          ? { ...category, categoryName: name }
          : category
      )
    );
    handleCancelEdit();
  };

  // カテゴリを削除（DB から削除してから画面に反映）
  const handleDelete = async (id: number, name: string) => {
    const usageCount = getUsageCount(id);

    // 使用中のカテゴリは削除できないようにする
    if (usageCount > 0) {
      alert(
        `「${name}」は予算・支出で ${usageCount} 件使用されているため削除できません。`
      );
      return;
    }

    if (!confirm(`「${name}」を削除してもよろしいですか？`)) {
      return;
    }

    const ok = await callApi(() => deleteCategory(id));
    if (!ok) return;

    setCategories((prev) => prev.filter((category) => category.id !== id));

    if (editingId === id) {
      handleCancelEdit();
    }
  };

  // API からの読み込み中・失敗時
  if (isLoading || loadError) {
    return <DataLoadStatus isLoading={isLoading} loadError={loadError} />;
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">カテゴリ管理</h2>

      {/* 追加フォーム */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAdd();
        }}
        className="flex gap-2 mb-6"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 border rounded-lg p-3"
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          placeholder="新しいカテゴリ名を入力してください"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          追加する
        </button>
      </form>

      {/* カテゴリ一覧 */}
      {categories.length > 0 ? (
        <ul className="border rounded-lg divide-y">
          {categories.map((category) => {
            const usageCount = getUsageCount(category.id);

            return (
              <li
                key={category.id}
                className="flex items-center gap-2 p-3"
              >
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
                      className="flex-1 border rounded-lg p-2"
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

                    <span className="text-sm text-gray-400">
                      使用中 {usageCount} 件
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        handleStartEdit(category.id, category.categoryName)
                      }
                      className="px-3 py-1 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                    >
                      編集
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(category.id, category.categoryName)
                      }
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
        <p className="text-sm text-gray-400">
          カテゴリが登録されていません。
        </p>
      )}
    </div>
  );
}
