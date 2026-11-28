# daily-harness

書籍『時間術大全(Make Time)』の毎日の回し方(ハイライト、レーザー、チャージ、チューニング)を、紙のノートの代わりに記録するための個人用アプリ。
本の要点は `docs/reference/make-time-briefing.md`。

## 現在の状況と次の作業

**要件定義の前**。技術スタックも未定。

1. 要件定義を `design-process` skill で詰める(grill。作業ファイルは `docs/local/`)
2. 結論を Epic の issue に書き、sub issue に切る(環境構築も sub issue の1つ)
3. issue を1つずつ片付ける

技術スタックは要件から決める。要件より先に決めない。

## skill の使い分け

| 場面 | skill |
|---|---|
| 要件定義、データの形や保存先、ログインや同期の設計 | `design-process` |
| commit、push、PR、レビュー対応 | `development-workflow` |
| テストを書く | `test-strategy` |
| 残る日本語(issue、PR、docs、commit message)を書く | `japanese-writing` |
| コードのコメントを書く | `comment-quality` |
| メインセッションが Fable のとき | `orchestration` |

## 置き場所

- `docs/reference/`: 元にする資料
- `docs/local/`: grill の作業ファイル、goal のファイル、PR の画像(Git 管理外)
- `CONTEXT.md`、`docs/adr/`: 用語集と判断記録(domain-modeling skill が作る)
- `.github/ISSUE_TEMPLATE/`: Epic と sub issue のテンプレート
