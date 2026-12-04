# 家計簿アプリ（expense-manager）

予算と支出をカレンダー上で管理する家計簿アプリです。日ごとに予算・支出を登録し、月ごとの合計と残額を確認できます。

## 主な機能

- **会員登録・ログイン**：メールアドレスとパスワードで登録・ログインします。ログイン状態は JWT（httpOnly クッキー）で保持します。
- **カレンダー**
  - 日付ごとに予算・支出を追加・編集・削除できます。カテゴリとメモは任意です。
  - 月ごとに、予算合計・支出合計・通常予算の残額・予備費の残額を表示します。
  - 予備費を月ごとに設定できます。支出は「通常予算から」と「予備費から」を選べます。
  - 祝日を表示します（[holidays-jp API](https://holidays-jp.github.io/) から取得）。
- **カテゴリ管理**：カテゴリを追加・編集・削除できます。予算・支出で使用中のカテゴリは削除できません。
- **マイページ**：会員情報の編集、パスワードの変更、ログアウトができます。

データはログイン中のユーザーごとに分かれており、他のユーザーのデータは参照・変更できません。

## 使用技術

| 分類 | 技術 |
|---|---|
| フレームワーク | Next.js 16（App Router）、React 19 |
| 言語 | TypeScript |
| スタイル | Tailwind CSS v4、lucide-react（アイコン） |
| データベース | MySQL（mysql2） |
| 認証 | jose（JWT）、bcrypt（パスワードのハッシュ化） |
| 開発ツール | ESLint、Prettier |

## セットアップ

1. 依存パッケージをインストールします。

   ```bash
   npm install
   ```

2. MySQL にデータベースを作成し、[db/schema.sql](db/schema.sql) を実行してテーブル（`users`・`categories`・`budgets`・`expenses`・`reserve_budgets`）とインデックスを作成します。

   ```bash
   mysql -u ユーザー名 -p データベース名 < db/schema.sql
   ```

3. プロジェクト直下に `.env.development` を作成し、次の環境変数を設定します。

   | 変数名 | 内容 |
   |---|---|
   | `DB_HOST` | MySQL のホスト名 |
   | `DB_PORT` | MySQL のポート番号 |
   | `DB_USER` | MySQL のユーザー名 |
   | `DB_PASS` | MySQL のパスワード |
   | `DB_NAME` | データベース名 |
   | `DB_SSL` | `true` にすると DB に暗号化して接続する（TiDB Cloud では必須。手元の DB では不要） |
   | `BASE_URL` | アプリの URL（例：`http://localhost:3000`） |
   | `JWT_SECRET` | JWT の署名に使う秘密鍵（十分に長いランダムな文字列） |

4. 開発サーバーを起動し、http://localhost:3000 を開きます。

   ```bash
   npm run dev
   ```

## コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番用にビルド |
| `npm run start` | ビルドしたアプリを起動 |
| `npm run lint` | ESLint でチェック |
| `npm run format` | Prettier でコードを整形 |

## ディレクトリ構成

```
db/
└── schema.sql          # テーブル定義・インデックス
src/
├── app/
│   ├── (app)/          # ログイン後の画面（サイドメニューあり）
│   │   ├── calendar/   # カレンダー
│   │   ├── categories/ # カテゴリ管理
│   │   └── account/    # マイページ（会員情報の編集・パスワード変更）
│   ├── (auth)/         # ログイン前の画面（共通の背景とアプリ名）
│   │   ├── login/      # ログイン
│   │   └── register/   # 会員登録
│   └── api/            # API（Route Handler）
├── components/         # 画面の部品
├── hooks/              # カスタムフック（API からのデータ取得・送信中の状態管理・祝日取得）
├── lib/
│   ├── server/         # サーバー専用（DB 接続・認証・API の共通処理・入力チェック）
│   │   └── repositories/ # テーブルごとの読み書き（SQL はここだけに書く）
│   ├── client/         # ブラウザ専用（API の呼び出し）
│   └── shared/         # 共通（画面の一覧・支出元などの種類の定義・集計・書式・スタイル・入力値のルール）
├── types/              # 型定義
└── proxy.ts            # ログイン状態によるページの振り分け
```
