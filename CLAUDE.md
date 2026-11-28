# daily-harness

書籍『時間術大全(Make Time)』の毎日の回し方(ハイライト、レーザー、チャージ、チューニング)を、紙のノートの代わりに記録するための個人用アプリ。
本の要点は `docs/reference/make-time-briefing.md`。

## 現在の状況と次の作業

要件定義は済み。親 issue #1 に、決めたこと(技術スタック、置き場所など)と子 issue の一覧がある。
子 issue(#2 から順に)を1つずつ片付ける。取りかかる時に `design-process` skill で詳細を詰める。

- 技術: Rails ＋ React(TypeScript、vite_rails)、SQLite、Fly.io、Devise
- 手元は Docker Compose で動かす。GitHub Actions は回さず、PR の前に手元で `bin/ci` を回す
- 画面のモック(2版目): https://claude.ai/artifact/EGXEt1zY2JDfmp65dzpTkt

## skill の使い分け

| 場面 | skill |
|---|---|
| 要件定義、データの形や保存先、ログインや同期の設計 | `design-process` |
| commit、push、PR、レビュー対応 | `development-workflow` |
| Ruby と Rails のコードを書く | `rails-coding-philosophy` |
| 画面(React)のコードを書く | `frontend-conventions` |
| migration と `docs/database-design.md` を書く | `migration-workflow` |
| テストを書く | `test-strategy` |
| 残る日本語(issue、PR、docs、commit message)を書く | `japanese-writing` |
| コードのコメントを書く | `comment-quality` |
| メインセッションが Fable のとき | `orchestration` |

## 置き場所

- `docs/reference/`: 元にする資料
- `docs/local/`: grill の作業ファイル、goal のファイル、PR の画像(Git 管理外)
- `GLOSSARY.md`、`docs/adr/`: 用語集と判断記録(domain-modeling skill が作る)
- `.github/ISSUE_TEMPLATE/`: Epic と sub issue のテンプレート
