---
name: design-process
description: Use when settling what the daily-harness app should do (要件定義) or designing a feature that adds or changes the data model, storage, or sign-in/sync rules. Defines one grill pass that settles 要件 → 基本設計 → データ設計 → 詳細設計 top-down without stage gates, MUST/WANT/OUT separation, grill conversations in a working file under docs/local/, one adversarial review before writing the issue, writing the Epic and sub issues once at the end and when to split them, when to make a screen mock, and the thin goal file (docs/local/goal/) that points at the issue. Skip for bug fixes, minor edits, single-field additions, and obvious implementations (grill briefly, then build).
---

# 設計プロセス

別のプロジェクトの設計プロセスを、個人開発向けに移植したもの。
決めるのも作るのも作業者(リポジトリの持ち主)1人なので、他の人の確認を待つ手順は持たない。

## 適用する設計タスク

- アプリ全体の要件定義(最初の1回と、方向を大きく変えるとき)
- 記録するデータの形や、保存先の新設や変更
- ログイン、端末間の同期、外部サービスとのつなぎ方の新設や変更

## 適用しない(通常の実装フローへ)

- データの形も保存先も変えない、新しい画面や機能(grill で詰め、結論と完了条件を issue に書いてから作る。issue は `.github/ISSUE_TEMPLATE/implementation.md` で作り、親 Issue の行は消す)
- バグ修正
- 既存機能の小修正
- 項目を1つ足すだけの変更
- レビュー指摘対応
- 明らかに自明な実装

迷ったら作業者に「これは設計プロセスに乗せますか？」と確認する。

## 流れ

```
grill で詰める(要件 → 基本設計 → データ設計 → 詳細設計を、1回の grill で上から決める)
  → (画面を作るか変えるときだけ)モック → 表記などを直す
    → 敵対的レビュー(1回)
      → issue に書く(1回)
        → goal に渡すファイル
```

段階ごとに確定して issue へ移すことはしない(段階ごとの往復で時間がかかるため)。
grill は前提の決まった問いから出すので、段階で区切らなくても、要件から順に決まる。

| issue の章 | 内容 | 書く場所 |
|---|---|---|
| 1. 要件定義 | 背景 / 目的 / 前提となる方針 / MUST / WANT / OUT / ユースケース / 非機能 / 紙との違い / 仮決め | Epic の issue の 1 章 |
| 2. 基本設計 | 画面構成 / 機能一覧 / 概念データモデル / 主要フロー(うまくいかないときの行き先も)/ 外部とのつなぎ方 | Epic の issue の 2 章 |
| 3. データ設計 | 保存先 / テーブルや項目 / データの移し方 / 持たないもの | Epic の issue の 3 章。実装より前の commit で `docs/database-design.md` へ移す |
| 4. 詳細設計 | 人が決めたことだけ(下の「詳細設計に書くもの」)と、完了条件 | sub issue。分けないときは Epic の issue の 4 章 |

章の中身はテンプレートに従う。

- Epic: `.github/ISSUE_TEMPLATE/feature-design.md`
- sub issue: `.github/ISSUE_TEMPLATE/implementation.md`

章を飛ばさない。章が空いていることで、決めていない所が見つかる。
当てはまらない章は「なし」と書くか、テンプレートの指示どおり節ごと消す。

## 最初の要件定義(アプリ全体)

最初の1回は、技術スタックと環境構築も 3 章の後に「技術スタック」として決める。
技術スタックは要件(どの端末で使うか、オフラインで書くか、同期が要るか)から決める。要件より先に決めない。
決めたら、環境構築を最初の sub issue にする。

元にする資料は `docs/reference/make-time-briefing.md`(本の4ステップと、毎日の振り返りの記録項目)。

## 運用ルール

- 議論は会話で詰め、結論は作業ファイル `docs/local/<作業名>-grill.md` に都度反映する(議論の往き来を可逆にするため)
- 敵対的レビューの指摘を反映したら、作業ファイルの結論を issue の本文へ移す。issue を作る前と大きく書き換える前に、作業者にタイトルと本文を見せて確認を取る
- 詰めるときは Skill ツールから `mattpocock-skills:grilling` と `mattpocock-skills:domain-modeling` の2つを呼ぶ
  - domain-modeling は用語集 `CONTEXT.md` と判断記録 `docs/adr/` をリポジトリ直下に作る(Git 管理)
  - 選択肢と自由入力でまとめて答えたいときは `grilling-viz:grilling-viz` を使ってよい
- 決定は作業者がする。各論点には推奨を1つ付けて出す(選択肢そのものが答えの時だけ、2〜4案を推奨順に並べる)
- 細目(数値の精度、文字列長など)は提案して作業者のレビューで済ます
- 要件の認識違いに気づいたら、その下で決めたことも見直す(作業ファイルを訂正する。issue に書いた後なら issue も)
- **MUST / WANT / OUT の分離**が議論の拡散を防ぐ最大の道具。頼まれていないことは OUT に書いて区別する
- すぐ決められないことは仮決めで進め、要件定義の「仮決め」の章に書く。実際に使ってみて確かめる

## 議論を発散させない

中の作り(詳細設計)の都合で、要件を決めない。
要件が動くと、その下で決めたことが無効になるため。

## 敵対的レビュー

issue に書く前に1回、反論役のサブエージェントにレビューさせる。

- 渡すもの: 作業ファイル、`CONTEXT.md`、関係する issue の番号、モックがあればそのリンク
- 頼むこと: 反論する役として読み、次を探して一覧にする
  - 決めていない所(章が空いている、「など」でぼかしている)
  - 抜けている流れ(書き忘れた日、日付をまたぐ、データが無いとき、端末が違うとき)
  - 要件と設計の間の矛盾
  - `CONTEXT.md` の言葉と食い違う言葉
- 返ってきた指摘は、推奨を付けて作業者に見せ、決めてから反映する

## 画面のモック

画面を新しく作るか、見た目や流れを変えるときだけ、grill で画面の流れが決まった後に作る。

- Artifact(claude.ai の非公開のページ)に HTML で作り、作業ファイルの基本設計にリンクを書く(issue に書くときは、基本設計の「モック」の行へ)
- モックを見て見つかった点(表記、項目の並びなど)は、作業ファイルの基本設計に戻して直す

## issue の分け方

基本は 1 issue = 1 PR にし、詳細設計と完了条件を Epic の issue の 4 章に書く。
次のどれかに当たるときだけ、sub issue に分ける。

1. 確かめ方が違う塊がある(画面で確かめる / コマンドとデータで確かめる)
2. 片方だけ先に出しても意味があり、先に使い始めたい

差分が大きいことは、分ける理由にしない。

データ設計書の更新は、実装より前の commit で足りる。データ設計書だけの issue にはしない。

## 詳細設計に書くもの

人が決めたことだけを書く。完了条件と重なってよい。

- 使うライブラリ、保存の形、削除の挙動、外部とのつなぎ方
- 規約から外れる所と、その理由

規約で決まる細部(URL の形、入力チェックの数字など)は書かない。
実装する Claude が規約に従って決め、PR の「Claude が判断したこと」に出す。

## 設計が終わったら、goal に渡すファイルを作る

詳細設計と完了条件まで issue に書いたら、実装から PR の作成までを任せるための指示のファイルを作る。
作業者はこのファイルを goal コマンドに渡すだけで、PR の作成まで放置して進められるようにする。

仕様は issue に一本化する。goal のファイルには、issue に書けないことだけを書く。

- 置き場所: `docs/local/goal/<issue 番号>-<作業名>.md`(Git 管理外)
- 作ったら、パスと、作業者が打つ1行(goal コマンドにこのファイルを渡す)を伝える
- 会話でしか決まっていないことが残っていたら、先に issue に書き足す

```markdown
# #<番号> <タイトル>を PR の作成まで進める

## 前提
- 作業ブランチ <ブランチ名>(`origin/main` の最新から切る)
- 仕様は issue #<番号> の本文と全コメントがすべて。Epic #<番号> と CONTEXT.md も読む
- issue と食い違う判断が要るときは止まる

## 今回だけの事情
- <issue に書けない手元の事情。無ければ「なし」>

## 進め方
- `development-workflow` の「設計の後、PR の作成まで任されたとき」に従う
- PR を作る直前に、issue #<番号> の完了条件を1つずつコード、テスト、動作確認と照らし、満たしたものに issue の本文でチェックを付ける

## 最後の報告
- PR の URL、できたこと、完了条件のチェックの結果(満たした数と全体の数、満たせなかったものと理由)、Claude が判断したこと、直さなかった指摘と理由、作業者が確かめること
```
