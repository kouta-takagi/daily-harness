# データ設計

表と列の説明の正本。
SQLite は表と列の説明を保存しないので、説明はここにだけ書く(`migration-workflow`)。
全部の表に共通の `id`、`created_at`、`updated_at` は書かない。

## users(アカウント)

アプリを使う人1人分(`GLOSSARY.md` の「アカウント」)。
アカウントはコマンド(`bin/rails user:create`)で作る。新規登録の画面は #9 まで無い。

| カラム | 型 | 制約 | 例 | 説明 |
|---|---|---|---|---|
| email | string | NOT NULL、一意 | `me@example.com` | ログインに使うメールアドレス |
| encrypted_password | string | NOT NULL | bcrypt の文字列 | パスワードを暗号にしたもの。画面と JSON には出さない |
| remember_created_at | datetime | | `2026-11-28 21:00` | ログイン状態を覚え始めた時刻。ログアウトすると空になり、全部の端末で覚えたログインが切れる |

- email に一意の索引を付ける
- 持たないもの: 名前、時刻帯(全部日本時間で扱う)、ログインの記録(Devise の trackable)
