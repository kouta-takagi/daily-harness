---
name: test-strategy
description: Use when writing or modifying tests in daily-harness, and whenever touching spec/**/*.rb or app/javascript/**/__tests__/*.test.{ts,tsx}. Defines t-wada TDD style (red → green → refactor, ToDo list, 仮実装 → 明白な実装 → 三角測量), the mandatory spec set for new models/controllers (model spec, factory, request spec), Japanese describe/context/it wording, let/let! setup rules, mock policy (factory and the real DB first, stub only external APIs), request specs that prove one user cannot read or change another user's records, date-boundary tests at the 4 a.m. JST cut-off, and vitest for the React screens (pure functions and zod schemas always; components only for branches, shared parts, and irreversible operations). Consult before writing any new test file.
---

# テスト方針

carat と仕事のリポジトリの方針を移植したもの。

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

重複するセットアップ(テストデータの作成、変数準備)は、テストの枠組みの仕組み(RSpec の `let` / `let!`、vitest の `beforeEach`)でまとめる。
`describe` / `context` の冒頭で宣言し、各 `it` 内では参照するだけにする。テストの「本質」(振る舞いの assertion)と「セットアップ」を分離するため。

```ruby
# OK: let で集約
RSpec.describe Want, type: :model do
  let(:want) { build(:want) }

  describe "バリデーション" do
    it "既定の値で valid" do
      expect(want).to be_valid
    end

    it "名前が空なら invalid" do
      want.name = ""
      expect(want).not_to be_valid
    end
  end
end
```

```ruby
# NG: 同じ build を毎回書く
it "既定の値で valid" do
  want = build(:want)
  expect(want).to be_valid
end
```

例のモデル名と列名は説明のための仮のもので、実際の名前は各 issue のデータ設計で決める。

## モック方針

- factory と実際の DB を使うテストを優先する。安易な `allow(...).to receive(...)` は medium 指摘相当(`/self-review` で指摘される)
- 外部 API(メールの送信サービスなど)だけは差し替える。テストから実際の API を呼ばない

## 日付と時刻

このアプリは「1日」を単位に記録するので、日付の境目のテストを必ず書く。

- 現在時刻はテストの中で固定する(実行した時刻で結果が変わらないようにするため)。RSpec は `travel_to`、vitest は `vi.useFakeTimers()` と `vi.setSystemTime()`
- 日付は日本時間の朝4時で切り替わる(親 issue #1)。朝4時の前後(3:59 と 4:00)、深夜0時の前後、月末、年末を、関係する振る舞いごとに試す

## バックエンド(RSpec と factory_bot)

### 新しいモデルと controller には、3つを必ず作る

- `spec/models/<name>_spec.rb`
- `spec/factories/<name>.rb`
- `spec/requests/api/<name>_spec.rb`

`RSpec.describe` には `type:`(`:model`、`:request` など)を必ず書く。置き場所から種類を推し量らせない(書いてあれば、ファイルを動かしても種類が変わらないため)。

### 文言の例

- `describe`: "ファクトリ" / "バリデーション" / "アソシエーション" / "GET /api/wants"
- `context`: "未ログインのとき" / "ログインしているとき" / "他の人のやりたいことを指したとき"
- `it`: "名前が空なら invalid" / "401 を返す" / "404 を返す"

### 他の人のデータに届かないことを確かめる

データは本人にしか見えない(`rails-coding-philosophy` の「自分のデータだけを見せる」)。
記録を読む、書く API の request spec には、次の2つを必ず入れる。

- 未ログインのとき、401 を返す(Devise が 401 を返すのは JSON の要求のときだけなので、`get "/api/...", as: :json` のように JSON で投げる。形を付けないと、ログイン画面への 302 になる)
- 他の人の記録の id を指したとき、404 を返し、その記録が変わらない

### 回すコマンド

- 関係する spec だけ: `docker compose exec web bin/rspec spec/models/want_spec.rb`
- 全部: `docker compose exec web bin/rspec`

## 画面(React、vitest)

- テストは、試すファイルの隣の `__tests__/` に置く(例: `features/want/lib/__tests__/schema.test.ts`)
- **必ず書く**: `lib/` と `shared/` の純粋関数、zod の入力の検証、queryKey の factory の枝の境界
- 部品と hooks のテスト(Testing Library)は、次のどれかに当たるときだけ書く
  1. 状態で表示が変わる所(例: 「前回やらなかった」を一覧の上に出す)
  2. 2つ以上の画面で使う共通の部品(`shared/`)
  3. 誤ると記録が消える、取り消せない操作
- 当たらない、1つの画面の見た目、フォームの並び、画面の移り変わりは書かない。壊れたら直す
- API は、部品のテストでは `vi.mock` で差し替える。サーバーとの食い違いは request spec と内蔵ブラウザでの動作確認で見る
- 画面を通しで確かめるのは、Claude デスクトップの内蔵ブラウザを動かす動作確認(`development-workflow`)。自動の E2E のテストは書かない
- 道具: vitest、@testing-library/react、@testing-library/jest-dom、jsdom
- 回すコマンド: `docker compose exec web npm test`
