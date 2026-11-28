---
name: migration-workflow
description: Use when adding or editing Rails migrations or docs/database-design.md in daily-harness. Conventions; prefer `change do` (auto-reversible); rollback test required when using reversible/up-down/raw SQL/data migrations; SQLite specifics (no table/column comments, limited ALTER TABLE, foreign keys and NOT NULL/unique constraints must be declared); docs/database-design.md is authoritative, holds the table and column descriptions, and is updated in a separate commit before the migration. Use whenever touching db/migrate/**/*.rb, db/schema.rb, or docs/database-design.md.
---

# マイグレーション運用

carat と仕事のリポジトリの運用を、SQLite 向けに移植したもの。

## 適用方法

- 手元で流す: `docker compose exec web bin/rails db:migrate`
- 作り直す: `docker compose exec web bin/setup --reset --skip-server`
- 本番(Fly.io)で流す時点は #4 で決める

## 表と列の説明は docs に書く

SQLite は、表と列の説明(`comment:`)を保存しない(Rails の SQLite 用の部品が受け流す)。
そのため、説明は `docs/database-design.md` にだけ書き、migration に `comment:` は付けない(付けても DB に残らず、書いた説明が嘘の置き場所になるため)。

- 説明は、その列に入る値の意味を書く。取りうる値が決まっている列は、値も書く(例: 「done(やった)/ partial(一部やった)/ not_done(やらなかった)」)
- `id`、`created_at`、`updated_at` には書かない

## 制約を付ける

SQLite は型に緩い(文字列の列に数を入れても止めない)。データを守るのは、付けた制約と model の検証になる。

- 空を許さない列には `null: false`
- 重なりを許さない組み合わせには一意の index(`add_index ..., unique: true`)。model の `validates ... uniqueness:` だけに頼らない(2台から同時に保存すると、検証をすり抜けるため)
- 別の表を指す列は `t.references ..., foreign_key: true`
- 取りうる値が決まっている列は、model の `enum` と検証で止める

## SQLite で気をつけること

- 列の型や制約を変える migration(`change_column`、`change_column_null` など)は、Rails が新しい表を作って行を写し、古い表と入れ替える(1つのトランザクションの中なので、途中で落ちれば元の表に戻る)。行が多い表では時間がかかり、その間は書き込めないので、手元で本番に近い量のデータで試してから出す
- 日時は UTC で保存される。「その日」の判定は保存した時刻ではなく、日本時間の朝4時で切った日付で行う(親 issue #1。どの列に何を持つかは各 issue のデータ設計で決める)

## reversible / rollback テスト

- 全 migration は **`change do` で書く**(Rails 標準 DSL の自動 reversible に乗る)
- `add_column` / `create_table` / `add_index` / `add_reference` などの標準 DSL なら **rollback テスト不要**
- 以下のときは rollback テスト必須(手元で `db:migrate` → `db:rollback` → `db:migrate` を流し、`db/schema.rb` が元に戻ることを確かめる):
  - `reversible` ブロックを使うとき
  - `up` / `down` を個別に書くとき
  - SQL 直書き(`execute "..."`)
  - データ移行(`Model.find_each { ... update! ... }` など)

## docs/database-design.md の更新

- 設計文書 `docs/database-design.md` が **正本**。実装に合わせて都度更新する
- 新規テーブルや構造変更は、docs を **先に独立 commit** する(設計 → migration の順)
- 軽微なカラム追加だけなら migration と同じ commit でもよい
- テーブルは必要になった分だけ追加する(最初に全部作らない)
- 実装中に「docs のカラムが要らない、足りない、機能しない」と判断したら、独断で docs を書き換えず **必ず作業者に質問する**(仕様変更を伴う判断のため)

## 列を消す、列の名前を変える

1つの PR で、列を読まなくするコードと、列を消す migration を一緒に出してよい。
サーバーは1台で、使うのは作業者だけなので、古いコードと新しい DB が並んで動く時間がほとんど無いため。

- 出した後に古い版へ戻すときは、消した列を読むコードに戻るので落ちる。戻すときは、列を戻す migration も一緒に出す

## 確認必須

- 新規 DB スキーマの追加 / 既存マイグレーションの破壊的変更は独断禁止 → 必ず作業者に確認
