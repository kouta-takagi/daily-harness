---
description: PR を作る直前と、PR の後の大きい修正の push 前のセルフレビュー(このリポジトリ固有の観点で指摘のみ)
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(git rev-parse:*), Bash(git merge-base:*)
---

セルフレビューを実行する。**指摘のみ(read-only)**。コードは書かない、ファイルは変更しない、コミットしない。

`/code-review`(汎用のバグ検出と品質クリーンアップ)とは観点が違う別物で、代替にならない。

# 手順

## 1. base の判定と対象有無の確認

1. `$ARGUMENTS` が指定されていればそれを base とする
2. 指定がなければ `main` を base とする

判定した base を `<BASE>` として、変更ファイル一覧を取得する。
名前が変わっただけのファイル(`git diff -M --name-status` で `R100` のもの)は、レビューの対象から外す。

- `git diff --name-only <BASE>...HEAD`
- `git diff --name-only`
- `git diff --name-only --staged`

`git diff <BASE>...HEAD` が失敗した場合は、その旨を報告して終了する。
3つすべて空なら「レビュー対象の変更がありません」と報告して終了する。

**この段階で diff 本文は取得しない**。本文の取得は、各エージェントが自分の担当領域だけ行う。

## 2. 3つの並列エージェントでレビュー

Agent ツールで以下のエージェントを**同一メッセージ内で並列起動**する(`subagent_type: general-purpose`, `model: sonnet`)。
担当パスに変更が無いエージェントは起動せず、最終レポートに「対象変更なし」と書く。

各エージェントは、**自分の担当パスに絞って `git diff` を自分で実行**する。例(データと保存):

```
git diff <BASE>...HEAD -- app/ lib/ db/ config/ Gemfile Gemfile.lock ':!app/javascript/' ':!app/views/**/*.erb'
git diff -- app/ lib/ db/ config/ Gemfile Gemfile.lock ':!app/javascript/' ':!app/views/**/*.erb'
git diff --staged -- app/ lib/ db/ config/ Gemfile Gemfile.lock ':!app/javascript/' ':!app/views/**/*.erb'
```

各エージェントの prompt には次を含める。

- `<BASE>` の値
- 担当パス
- 担当観点のチェックリスト(下記)
- 出力フォーマット(3章)
- 禁止事項: ファイル編集、コード生成(修正方針は文章のみ)、git の変更系コマンド、diff 本文のファイル保存
- ファイルの文脈が要るときは Read で開いてよい(変えない)。パスは作業ディレクトリからの相対パスで扱う

### Agent #1: データと保存

担当パス: `app/ lib/ db/ config/ Gemfile Gemfile.lock`(`app/javascript/` と ERB は除く。`':!app/javascript/' ':!app/views/**/*.erb'` を末尾に足す。jbuilder はこちらで見る)

1. **他の人のデータに届かないか(原則 high)**: 記録を、ログインした人の関連からたどって引いているか(`Want.find` のように全員の行から引いていないか)。画面から来た id が指す先(日報のハイライトが指すやりたいこと、など)を、同じ人のものか確かめているか。門番(`authenticate_user!`)の無い controller や action が無いか
2. **データを失う恐れ(原則 high)**: 保存の失敗を握りつぶしていないか(`save` の戻り値を見ていない、など)。上書きで前の記録が消えないか。2台から同じ欄を直したとき、あとに保存したほうが残り、別の欄が消えないか
3. **日付の境目(原則 high)**: 「その日」を日本時間の朝4時で切っているか。`Time.now`、`Date.today` を使っていないか
4. **N+1 とクエリ**: ループの中の関連の参照、`includes` / `preload` の漏れ、`count` を `exists?` にすべき所
5. **マイグレーションの安全性**: 戻せるか。`null: false`、一意の index、外部キーの漏れ。既存データと食い違う制約を足していないか(`migration-workflow`)
6. **JSON に出す項目**: モデルをそのまま `render json:` に渡していないか。jbuilder に、見せてはいけない項目(パスワードの暗号、トークン)を書いていないか。キーを camelCase に変えていないか
7. **Strong parameters**: `permit` の漏れ(保存できない)、多すぎる `permit`(持ち主の id などを書き換えられる)
8. **書き方の規約**: Service Object、`app/services/`、肥大した controller、1つのメソッドに2つ以上の検証(`rails-coding-philosophy`)。Rails や gem の標準で済むのに独自の仕組みを足していたら medium
9. **秘密情報と個人情報(原則 high)**: API キーやパスワードの直書きやログ出力。日々の記録(個人の振り返り)を必要以上にログや外部へ出していないか
10. **日本語**: typo、表記揺れ、エラーメッセージの不自然な日本語、`GLOSSARY.md` の言葉との食い違い

### Agent #2: 画面

担当パス: `app/javascript/`(`*.test.ts`、`*.test.tsx` は除く)と `app/views/` の ERB(`app/views/**/*.erb`。jbuilder は Agent #1 が見る)

1. **XSS(原則 high)**: `dangerouslySetInnerHTML`、`innerHTML`、ERB の `raw` / `html_safe` で、利用者が書いた文字列を HTML として入れていないか
2. **API の呼び方**: `fetch` を直接呼んでいないか(`shared/api/client.ts` を通す)。`useEffect` と `useState` で取ってきていないか。queryKey を直書きしていないか。保存の後の無効化の漏れ(`frontend-conventions`)
3. **キー名**: API の返事と送る値を snake_case のまま扱っているか。camelCase への変換を挟んでいないか
4. **エラーの出し方**: サーバーのエラーを toast で出していないか。mutation のエラーを `useState` で別に持っていないか
5. **`useEffect`**: 依存配列の漏れ(古い値を読み続ける)、無限ループ、後始末の漏れ
6. **置き場所**: `features/<domain>/` の中が `components/`、`hooks/`、`lib/` だけか。`pages/` から index を通して import しているか。1つの機能でしか使わないものを `shared/` に上げていないか
7. **入力の手間とスマホ**: 毎日書く画面で、操作が増えていないか(本の振り返りは数分で書けることが前提)。スマホの幅(375px)で崩れないか、指で押せる大きさか
8. **日本語**: typo、表記揺れ、画面の文言の不自然な日本語、`GLOSSARY.md` の言葉との食い違い(「タスク」「削除」など)

### Agent #3: テスト

担当パス: `spec/` と、`app/javascript/` の中の `*.test.ts`、`*.test.tsx`

1. **テスト不足と観点漏れ**: 新しいモデルと controller に、model spec、factory、request spec の3つがあるか。境界値、異常系、日付の境目(朝4時の前後)のケースが抜けていないか
2. **他の人のデータ**: 記録を読む、書く API の request spec に、未ログインの 401 と、他の人の記録を指したときの 404 があるか
3. **モック過多**: 実際の DB を使うべき箇所が `instance_double` や `allow(...).to receive(...)` に置き換わっていないか
4. **factory の追従**: スキーマやモデルの変更に factory が追いついているか
5. **画面のテスト**: `lib/` と `shared/` の純粋関数と zod の検証にテストがあるか。書く条件に当たらない部品のテストを足していないか(`test-strategy`)
6. **日本語**: `describe` / `context` / `it` が日本語か

## 3. 出力フォーマット(各エージェントが従う)

指摘がある場合:

```
- 観点: <観点名>
- 重要度: high | medium | low
- 該当: <file>:<line>
- 指摘: <何が問題か(1〜2文)>
- なぜ問題か: <解説>
- 修正方針: <文章のみ。コードは書かない>
```

指摘なしのときは `観点 <名>: 指摘なし` と1行で書く。

重要度:

- **high**: データ破損、記録の消失、情報漏洩、セキュリティ違反のリスク
- **medium**: バグや保守性低下の可能性
- **low**: 改善した方が望ましい、スタイル寄り

## 4. 集計と最終レポート

```
## データと保存
<観点ごとの指摘 or「指摘なし」or「対象変更なし」>

## 画面
<観点ごとの指摘 or「指摘なし」or「対象変更なし」>

## テスト
<観点ごとの指摘 or「指摘なし」or「対象変更なし」>

## 集計
- high: N 件
- medium: N 件
- low: N 件

## 最優先で直すべき (high)
1. <file>:<line> — <一言要約>
```

high が0件なら「最優先」セクションは省略する。
