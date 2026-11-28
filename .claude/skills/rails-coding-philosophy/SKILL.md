---
name: rails-coding-philosophy
description: Use when writing, editing, or reviewing Ruby/Rails code in daily-harness. Enforces conventions; no service objects, PORO decomposition, rich domain models, concerns for one-model logic, Tell Don't Ask, Time.current (never Time.now), N+1 elimination via includes/preload, one validation per method, ids and URLs follow Rails defaults (integer ids, resources routes); the React screens call JSON APIs under /api built with jbuilder, snake_case keys with no case conversion, never render a model directly, 422 errors as { errors: full_messages }; screen GETs are guarded by Devise before rendering the SPA shell; records are always fetched through the signed-in user's associations (no Pundit); no raw/html_safe. Use whenever editing app/**/*.rb, db/**/*.rb, lib/**/*.rb, config/**/*.rb, or Gemfile.
---

# Rails コーディング哲学

別のプロジェクト(carat と、そこから移した仕事のリポジトリ)の規約を、個人開発向けに移植したもの。
**Transaction Script 禁止 / Service Object 禁止 / Rich Domain Model 派**。

例に出すモデルや列の名前(`Want`、`highlight_want_id` など)は説明のための仮のもので、実際の名前は各 issue のデータ設計で決める。

## 基本方針

- `app/services/` を作らない(Service / Manager / Command クラス全般禁止)
- Fat Model の解決策は Service Object ではなく **PORO 分解**(1 モデルの中の整理は concern。下の「1 モデルの中の整理は concern で分ける」)
- skinny controller, rich model(controller は CRUD ベース)
- 時刻と日付は `Time.current` と `Time.zone.today`。`Time.now` と `Date.today` は使わない(端末やサーバーの時刻帯で日付がずれるため)
- N+1 は `includes` / `preload` で必ず解消
- **Tell, Don't Ask**: 命じれば自ら判断し行動するオブジェクトを設計する
- 不正なデータを作るより、止まる作りを選ぶ(データの移行、入力のチェック)
- 設定の漏れ(環境変数など)は、既定値で隠さずにすぐ止める

## 新しく書く分は規約を最優先にする

既存のファイルに規約から外れた書き方(手書きの JSON、Service Object、英語の spec の文言など)が並んでいても、新しく足す分は最初から規約どおりに書く。
周りに揃えると、規約から外れた所が増えるため。

## ロジックの置き場所の判断フロー

1. 1 モデルのデータだけで完結 → そのモデルにメソッド追加(増えたら concern に分ける)
2. 値と計算(不変条件あり) → **Value Object (PORO)**
3. 条件判定 → **Policy Object (PORO)**
4. 複数モデルにまたがるドメイン概念 → **ドメインモデル (PORO)**
   - **クラス名は必ず名詞**(`Exchange`、`Process`、`Calculation` のような動詞名は禁止)
   - `complete` / `call` / `execute` / `perform` のような汎用エントリポイント禁止(手続き型の証拠)
   - 状態と複数の振る舞いを持たせる
5. 外部 API(メールの送信サービスなど)→ **Gateway / Adapter (PORO)**
6. インフラ層(ドメインロジックでない処理)のみ **Service Object を例外的に可**

## 1 モデルの中の整理は concern で分ける

1 モデルのデータだけで完結するロジックが増えたときは、PORO ではなく concern で分ける。

- `ActiveSupport::Concern` は、関連、scope、callback(`included`)とクラスメソッド(`class_methods`)をまとめて切り出す Rails の標準の仕組み
- 37signals(Fizzy、Campfire)は、モデルを責務ごとの concern を `include` で並べた形にしている。1 つの concern に、その責務の関連、scope、callback、メソッドをまとめる(例: `Want::Completable`)。名前は能力か役割にする
- ファイルを小さくするためだけの concern や、private メソッドだけの concern は作らない
- PORO は、表示用の整形や複数モデルにまたがる概念に使い、モデルの名前空間の下に置く

## カスタムバリデーションは 1 メソッド 1 検証

`validate :foo` で呼ぶメソッドは、独立した不変条件 1 つ、エラーメッセージ 1 つに限定する。
複数の条件を `if/elsif` で 1 メソッドに同居させない(条件が排他でも分ける)。メソッド名で検証内容を語らせる。

この原則は、トランザクション内で命令的に呼ぶガードメソッド(`publish!` の事前条件チェックなど)にも適用する。
複数チェックを束ねたいときは、各チェックを別メソッドに分け、集約メソッドは委譲だけにする。

### NG パターン(独立した 2 検証を 1 メソッドに同居)

```ruby
validate :highlight_consistency

def highlight_consistency
  if highlight_want_id.present? && other_want_ids.include?(highlight_want_id)
    errors.add(:highlight, "はその他と同じやりたいことを選べません")
  elsif highlight_want&.completed?
    errors.add(:highlight, "に完了したやりたいことは選べません")
  end
end
```

### OK パターン(検証ごとに分割し、名前で意図を語らせる)

```ruby
validate :highlight_not_in_others
validate :highlight_not_completed

def highlight_not_in_others
  return unless highlight_want_id.present? && other_want_ids.include?(highlight_want_id)

  errors.add(:highlight, "はその他と同じやりたいことを選べません")
end

def highlight_not_completed
  return unless highlight_want&.completed?

  errors.add(:highlight, "に完了したやりたいことは選べません")
end
```

**Why**: 検証単位で `validate` を分けると、メソッド名がそのまま仕様になり、どの不変条件を守っているかを一覧で追える。spec も検証ごとに独立して書ける。

## NG サイン(自己チェック)

- 新規 Service クラスを追加した
- モデル属性を外部から参照して条件分岐している
- 同じ条件判定が複数箇所にある
- モデルが `validates` と `belongs_to` のみ(貧血モデル)
- テストで大量の factory が必要

## バックエンド改修後

`development-workflow` の「品質の手順」で重い段に当たる PR では、`rails-simplifier:simplify` agent で 37signals スタイルからの逸脱を検出して直す。
それ以外の PR では agent を回さないので、書くときにこの skill で防ぐ。
検出対象: Service Object の混入 / 肥大 controller / boolean state column / `Time.now` の使用 / N+1。

## 画面と API の JSON

画面は React で作り、データは `/api` の下の JSON の API でやり取りする。
JSON、ID、URL は **Rails の標準**に合わせ、画面の側を合わせる。

- 画面を開く GET は、Devise の門番(`authenticate_user!`)を通してから画面の土台(React を読み込むだけの HTML)を返す。開いてよいかの判断を React に移さない
- JSON は jbuilder で作る(`app/views/api/**/*.json.jbuilder`)。一覧で1行ごとに partial を呼ばない(行の数だけ partial を探して描くので遅くなる)
- モデルをそのまま `render json:` に渡さない。出す項目を jbuilder に書く(列を足したときに、出すつもりの無い項目まで出るため)
- キーは snake_case のまま返し、画面も snake_case で読む。Rails と画面の間でキーを変換しない(変換の漏れで、値が黙って捨てられるため)
- ID は Rails 標準の整数の `id`。URL は Rails の CRUD ルーティング(`resources`)
- 保存できなかったら 422 で `{ "errors": record.errors.full_messages }` を返す。文言は日本語で、画面はそのまま出す。門番の応答(401、CSRF の 422)の形は変えない
- ログイン画面を React で作るとき(作り方は #5 で決める)は、ログインのように成功の後にページごと移る API は `{ "redirect_url": ... }` を返す

## 自分のデータだけを見せる

データは、ログインした本人にしか見えない(親 issue #1 の決定)。
役割ごとの権限は無いので、Pundit は入れない。

- 記録は必ず、ログインした人の関連からたどって引く(`current_user.wants.find(params[:id])`)。`Want.find(params[:id])` のように、全員の行から引かない
- 他の人の行の id を渡されたら、`RecordNotFound` で 404 にする(あるかどうかも教えない)
- 1つの記録が別の記録を指すとき(日報のハイライトがやりたいことを指す、など)は、指す先も同じ人のものかを model の検証で確かめる。画面が送ってきた id を、そのまま信じない
- request spec で、他の人のデータを読めず、書き換えられないことを確かめる(`test-strategy`)

## 返す項目はサーバー側で決める

JSON に項目を足すときは、**そのデータを誰が、どの状態で見てよいか**をサーバー側で決め、必要ならゲートする。

- 「画面で出し分けているから」はゲートを省略する理由にならない。**画面に描画されないことは認可ではない**。レスポンスに乗った時点で開発者ツールから見える
- 見せてはいけない項目(パスワードの暗号、トークン、ログインの記録)は、jbuilder に書かない

## XSS 対策(raw / html_safe を使わない)

- `raw` / `html_safe` を使わない。Rails の自動エスケープに委ねる
- **React で `dangerouslySetInnerHTML` を使わない。** React の自動エスケープに委ねる(`frontend-conventions`)
- CSP は有効にする(script と style は自分のサイトと nonce だけ)。自動エスケープの漏れがあっても、外から差し込まれた script を動かさないための保険

## 参考

- rhiroe「トランザクションスクリプトを書くのをやめよう」: https://rhiroe.github.io/blog/stop-using-transaction-script
- 37signals 非公式 style guide: https://github.com/marckohlbrugge/unofficial-37signals-coding-style-guide
- `ActiveSupport::Concern` の API ドキュメント: https://api.rubyonrails.org/classes/ActiveSupport/Concern.html
- Fizzy のソースコード: https://github.com/basecamp/fizzy
