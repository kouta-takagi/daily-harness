---
name: comment-quality
description: Use when writing or editing code comments in daily-harness. Enforces comment quality; do not bake implementation names (method/variable names) into comments (they rot when the code changes); write only 責務 WHAT and コード WHY, never 機能 WHY or caller usage; if a comment can't be concise it signals a naming/structure problem.
---

# コメント品質

コード内コメントの品質規約。読み手に意図が正しく伝わるコメントを書くための判断基準。

**通底する基準:** そのコメントは「半年後に、コードベースに不慣れな人が、その行だけ読んで」正しく意図を取れるか。取れないなら直す。

## 1. 実装の固有名を焼き付けない

他のメソッド / 変数の固有名や、具体的な実装手順をコメントに書かない。実装が変わるとコメントが嘘になる(追従漏れ)。意図は抽象で書く。

NG:
```ruby
# 照合は current_user が User.find_by で DB を引いて行う。
```
OK:
```ruby
# 版番号が DB と一致するセッションだけを有効とみなす。
```

## 2. 書くのは責務 WHAT とコード WHY だけ

書いてよい:
- **責務 WHAT**: 対象＋操作＋形式(呼び出し元から自明でないとき)
- **コード WHY**: 制約 / 非自明な選択理由 / 回避策

書かない:
- **機能 WHY**(なぜこの機能が欲しいか) → issue / PR / commit 側

良いコード WHY(書いて OK):
- 「外部の API は1回に送れる件数に上限があるため、ここで分けて送る」
- 「日付は端末の時刻帯で切る(深夜0時を過ぎてから書いた振り返りを、前の日に数えるため)」

## 3. うまくコメントできないときは立ち止まる

うまくコメントできないときは一度立ち止まる。原因が「日本語の言い回しが難しいだけ」か「命名 / メソッド分割でコード側に意図を出せる合図」かを見極め、後者ならコメントを工夫する前にコードを直す。

クラスやファイルの先頭のコメントは WHAT を1行で書く(「〜の管理 API」「〜の client」)。

## コメントを書くときのセルフチェック

| 症状 | 直し方 |
|---|---|
| メソッド名 / 変数名が書いてある | 抽象的な意図に書き換える(実装変更で陳腐化する) |
| 「なぜこの機能か」が書いてある | issue / PR 側へ。コメントは WHAT に絞る |
| うまくコメントできない / 長くなる | 命名やメソッド分割でコード側に意図を出せないか見極める |
