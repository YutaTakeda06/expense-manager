-- 家計簿アプリのテーブル定義（MySQL / MariaDB）
-- 新しく環境を作るときは、データベースを作成してからこのファイルを実行する
--   例：mysql -u ユーザー名 -p データベース名 < db/schema.sql
-- ※外部キーで参照されるテーブルから順に作成する

-- ユーザー
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL, -- bcrypt でハッシュ化した値
  `enabled` tinyint(1) NOT NULL DEFAULT 0, -- 会員登録 API は TRUE で登録する
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  -- メールアドレスの重複防止（同時登録は errno 1062 → API で 409）。ログイン時の検索にも使う
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- カテゴリ
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `category_name` varchar(50) NOT NULL, -- CATEGORY_NAME_MAX_LENGTH と合わせる
  PRIMARY KEY (`id`),
  -- 同じユーザーで同じ名前を禁止（errno 1062 → API で 409）。ユーザーごとの一覧取得にも使う
  UNIQUE KEY `uq_categories_user_name` (`user_id`, `category_name`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 予算
CREATE TABLE `budgets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `amount` int(10) unsigned NOT NULL,
  `category_id` int(11) DEFAULT NULL, -- カテゴリなしは NULL
  `memo` varchar(255) DEFAULT NULL, -- MEMO_MAX_LENGTH と合わせる
  PRIMARY KEY (`id`),
  -- 「ユーザーの、ある月の予算」の取得（WHERE user_id = ? AND date >= ? AND date < ?）に使う
  KEY `idx_budgets_user_date` (`user_id`, `date`),
  -- カテゴリの使用件数の集計に使う
  KEY `category_id` (`category_id`),
  CONSTRAINT `budgets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  -- 使用中のカテゴリは削除できない（RESTRICT。errno 1451 → API で 409）
  CONSTRAINT `budgets_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 支出（予算と同じ列＋支出元）
CREATE TABLE `expenses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `amount` int(10) unsigned NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `memo` varchar(255) DEFAULT NULL,
  -- 支出元（lib/shared/budgetTypes.ts の BUDGET_TYPES と合わせる）
  `budget_type` enum('normal', 'reserve') NOT NULL DEFAULT 'normal',
  PRIMARY KEY (`id`),
  KEY `idx_expenses_user_date` (`user_id`, `date`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `expenses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `expenses_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 予備費（月ごと）
CREATE TABLE `reserve_budgets` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `month` date NOT NULL, -- その月の1日
  `amount` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  -- 1ユーザー1か月に1件（INSERT ... ON DUPLICATE KEY UPDATE で登録・更新する）
  UNIQUE KEY `uq_reserve_budgets_user_month` (`user_id`, `month`),
  CONSTRAINT `reserve_budgets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `CONSTRAINT_1` CHECK (dayofmonth(`month`) = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
