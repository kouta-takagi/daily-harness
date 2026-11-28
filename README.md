# daily-harness

書籍『時間術大全(Make Time)』の毎日の回し方を、紙のノートの代わりに記録する個人用の Web アプリ。
決めたことと作業の一覧は、親 issue #1 にある。

## 手元で動かす

Docker Compose で動かす。`web` のコンテナが、Rails と Vite(画面の開発サーバー)を一緒に起動する。

```bash
docker compose up
```

`http://localhost:3100` を開く。
Rails と npm のコマンドは、`web` を起動したまま、別のターミナルで `docker compose exec web ...` で打つ。

```bash
docker compose exec web bin/rails console
```

DB は SQLite で、コンテナの `/app/storage` にある(名前付きボリューム。手元のフォルダからは見えない)。

```bash
docker compose exec web bin/rails dbconsole
```

## worktree ごとにポートを変える

2つ以上の worktree を同時に起動すると、ポートがぶつかる。
新しい worktree を作ったら、その直下に `.env` を作り、ほかの worktree と違う番号を書く。

```bash
cp .env.example .env
```

| 変数 | 既定 | 何のポートか |
|---|---|---|
| `WEB_PORT` | 3100 | Rails。ブラウザで開く |
| `VITE_RUBY_PORT` | 3136 | Vite。画面を直したときの書き換えの知らせが通る |

DB、gem、node_modules のボリュームは、worktree のフォルダ名で分かれる。
worktree を消す前に、その worktree の直下でボリュームも消す。

```bash
docker compose down -v
```

## PR の前に確かめる

GitHub Actions は使わない。PR を作る前に、手元で `bin/ci` を回す(中身は `config/ci.rb`)。

```bash
docker compose exec web bin/ci
```
