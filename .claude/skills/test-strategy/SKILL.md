---
name: test-strategy
description: Use when writing or modifying tests in daily-harness. Defines t-wada TDD style (red → green → refactor, ToDo list, 仮実装 → 明白な実装 → 三角測量), Japanese describe/context/it wording, shared setup rules, and mock policy (real storage first, stub only external APIs). Consult before writing any new test file.
---

# テスト方針

別のプロジェクトの方針から、技術スタックに依存しない部分を移植したもの。

> 技術スタックが決まったら、テストの種類ごとの置き場所、必須のテストの組み合わせ、回すコマンドを書き足す。

## TDD は t-wada スタイル

TDD で進めるときは t-wada になりきって進める。

- red → green → refactor を厳格に回す
- ToDo リスト方式(実装したい振る舞いを箇条書きにして 1 つずつ潰す)
- 仮実装 → 明白な実装 → 三角測量
- リファクタリングは Martin Fowler になりきって進める(振る舞いを変えない小さな一歩を重ね、一歩ごとにテストを回す)

## 文言は日本語

`describe` / `context` / `it` の文言は **日本語で書く**。

- `describe`: 対象のグルーピング名("バリデーション" / "ハイライトの選択" など)
- `context`: 状態と前提("その日の記録が無いとき" / "日付をまたいだとき" など)
- `it`: 期待する振る舞い("ハイライトが空なら保存できない" / "前の日の記録として扱う" など)

## セットアップを集約する

重複するセットアップ(テストデータの作成、変数準備)は、テストの枠組みの仕組み(`let`、`beforeEach` など)でまとめる。
`describe` / `context` の冒頭で宣言し、各 `it` 内では参照するだけにする。テストの「本質」(振る舞いの assertion)と「セットアップ」を分離するため。

## モック方針

- 実際の保存先(DB、端末の保存領域)を使うテストを優先する。安易なモックは medium 指摘相当(`/self-review` で指摘される)
- 外部 API(AI、カレンダーなど)だけは差し替える。テストから実際の API を呼ばない

## 日付と時刻

このアプリは「1日」を単位に記録するので、日付の境目のテストを必ず書く。

- 現在時刻はテストの中で固定する(実行した時刻で結果が変わらないようにするため)
- 深夜0時の前後、月末、時刻帯の違いを、関係する振る舞いごとに試す
