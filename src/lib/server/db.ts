import 'server-only';
import mysql, { type ResultSetHeader } from 'mysql2/promise';

// DB接続設定を環境変数から取得
const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  // DATE 型を JavaScript の Date ではなく文字列（例：'2026-12-01'）のまま受け取る
  // ※Date にすると JSON 化したときに UTC に変換され、日付が前日にずれるため
  dateStrings: true,
};

// DB接続プールを作成
const pool = mysql.createPool(dbConfig);

// SQL文を実行
export async function executeQuery<T = unknown>(
  sql: string,
  params: (string | number | null)[] = [],
): Promise<T[]> {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows as T[];
  } catch (err) {
    console.error('SQL実行エラー：', err);
    throw err; // エラーを呼び出し元に投げる
  }
}

// INSERT・UPDATE・DELETE を実行し、実行結果（追加したID・変更した行数など）を返す
export async function executeMutation(
  sql: string,
  params: (string | number | null)[] = [],
): Promise<ResultSetHeader> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(sql, params);
    return result;
  } catch (err) {
    console.error('SQL実行エラー：', err);
    throw err; // エラーを呼び出し元に投げる
  }
}

// MySQL のエラー番号
// 1062：UNIQUE 制約違反（例：同じユーザーで同じカテゴリ名）
// 1451：外部キー制約違反（例：予算・支出で使用中のカテゴリを削除しようとした）
export const MYSQL_ERROR_DUPLICATE_ENTRY = 1062;
export const MYSQL_ERROR_ROW_IS_REFERENCED = 1451;

// MySQL のエラー番号を取り出す（MySQL のエラーでなければ null）
export function getMysqlErrno(err: unknown): number | null {
  if (typeof err === 'object' && err !== null && 'errno' in err && typeof err.errno === 'number') {
    return err.errno;
  }
  return null;
}
