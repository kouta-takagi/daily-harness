---
name: development-workflow
description: Use when about to commit code, push, open or update a PR, write a PR body, or respond to PR review comments in daily-harness. Defines when to run checks (lint and tests before every commit; the quality pass once right before opening a PR, and again only before pushing large post-PR fixes; light PRs run /code-review only, PRs touching data model, storage, sign-in/sync, external APIs or personal data also run rails-simplifier, /self-review and /security-review), the local bin/ci gate before every PR (no GitHub Actions), branch strategy, Definition of Done, remote-mutation rules, PR body structure, review-response format, and how to check a Dependabot update PR before merge (npm ci then bin/ci, syncing the Ruby and Node versions). Never commit or open a PR without consulting this skill.
---

# 開発ワークフロー

commit / push / PR 作成と編集 / レビュー対応のルール集。
別のプロジェクトの運用を、個人開発向けに移植したもの。

手元は Docker Compose で動かす。Rails と npm のコマンドは `docker compose exec web ...` で打つ(`docker compose up` で web を起動しておく)。
GitHub Actions は回さない。merge の前の確かめは、手元の `bin/ci` だけにする。

## ブランチ

- 作業ブランチは `main` の最新から切る(`feature/`、`fix/`、`chore/`、`docs/`、`refactor/`)。PR の merge 先は `main`
- PR の粒度は大きめでよい(AI レビューが前提)。1 issue = 1 PR を基本にする

## コミットの基本

- コミットは節目ごと。`git add` はファイルを明示する(`git add -A` 禁止)
- commit は、いつも `git commit -m "…" -- <ファイル>` の形で、入れるファイルを指定する。`git mv` と `git rm` はその場で stage に入るので、指定しないと、前に動かした、消したファイルが別の commit に入る
- 秘密情報(API キー、パスワード、`.env` の中身)を含めない
- コミットメッセージは `feat:` / `fix:` / `docs:` / `chore:` / `refactor:` / `test:` の接頭辞＋日本語(`japanese-writing` を参照)

## Commit Workflow(必須・省略不可)

いつ何を回すかは、次の3つの時点で決まる。

| 時点 | 回すもの |
|---|---|
| commit の前(毎回) | lint、test(関連するテスト) |
| PR を作る直前(1回) | 下の「品質の手順」(PR の中身で、回す段が決まる)と、最後に `bin/ci` |
| PR を出した後の修正 | 大きい修正のときだけ、push の前に「品質の手順」と `bin/ci` をもう一度(下の線引き) |

PR を作る前の commit では、品質の手順を回さずに commit を積んでよい。
品質の手順は、実装が全部終わった後に、PR に入る変更全体に対して回す。

PR を出した後の修正で、次のどれかに当たるときは、push の前に品質の手順をもう一度回す。

- 新しいファイル(モデル、画面、migration など)を足す
- データの形、保存先、ログイン、同期、外部 API の呼び出しを変える
- 処理の流れを変える(条件分岐やメソッドの分け方を変える)

当たらない小さい修正(文言、名前、数行の直し、テストの追加だけ)は、lint と test だけで push してよい。
迷うときは作業者に聞く。

### commit の前(毎回)

1. **lint**
   - Ruby を変えたとき: `docker compose exec web bin/rubocop`
   - 画面を変えたとき: `docker compose exec web npm run lint` と `docker compose exec web npm run typecheck`。型の検査はこのコマンドで回す(中身は `tsc -b` で、テストのファイルも見る。`npx tsc --noEmit` で代えると、テストの型の誤りを見落とす)
2. **test**(関連するテスト)
   - Ruby を変えたとき: `docker compose exec web bin/rspec <関係する spec のパス>`
   - 画面を変えたとき: `docker compose exec web npm test`
3. **stage の中身**: `git add` の後、commit の直前に `git diff --cached --name-status` を打ち、この commit に入れるファイルだけが並んでいるかを見る。前に `git mv`、`git rm` したファイル(`R`、`D`)が残っていれば、それを入れる commit まで外しておく

### 品質の手順(PR を作る直前と、PR を出した後の大きい修正の push 前)

PR の中身で、回す手順を2段に分ける。

| PR の中身 | 回す手順(下の番号) |
|---|---|
| データの形、保存先、ログイン、同期、外部 API の呼び出し、個人情報の扱いのどれかに触る | 全部(1〜6) |
| それ以外(画面を足す、見た目、文言など) | 1、5、6。2〜4 は回さない |

迷うときは全部を回す。どちらの段にしたかを、PR 本文の「レビュー」に書く。

1. **`/code-review`**: バグ検出と品質クリーンアップのレビュー。Skill ツールから起動する(下記)。effort は付けず、デフォルトで回す(メインセッションが Fable のときだけ `orchestration` に従う)
   - 差分が大きい PR(目安は 1,500 行)は、領域ごとに分けて回す。1回に見る差分が大きいと、AI のレビューが粗くなるため
2. **`rails-simplifier:simplify` agent**(重い段、Ruby を変えたときだけ): 37signals の書き方から外れた所(Service Object、肥大した controller、boolean の状態の列、`Time.now`、N+1)を見つけて直す(`rails-coding-philosophy`)
3. **`/self-review`**(重い段): このリポジトリ固有の観点のセルフレビュー。`/code-review` とは観点が違う別物で、代替にならない
4. **`/security-review`**(重い段): ブランチの変更全体のセキュリティのレビュー。Skill ツールから起動する(下記)
5. 指摘を直したら、lint と test をもう一度回してから commit する
6. **動作確認**: 品質の手順で直し終えた最後に、実際に動かして確かめる(直す前に確かめると、直した後にやり直しになるため)
   - 画面を変えたとき: Claude デスクトップの内蔵ブラウザ(`mcp__Claude_Browser__*` のツール)で主要な流れ(golden path)を操作し、画面を撮って見た目の崩れも見る(撮った画像は確かめに使えば足り、PR に載せるかは任意。下の「PR に画像を載せる」)
   - 内蔵ブラウザの枠は横幅が狭い(800px ほど)ので、PC の幅は `resize_window` で 1280×900 にしてから確かめて撮る。スマホの幅は `resize_window` の `mobile`(375×812)。終わったら `desktop` に戻す。撮った画像は枠に合わせて縮むが、並びは指定した幅のものになる
   - 作業者が同じタブを触ることがあるので、確かめは `preview_start` で開いた自分のタブで行う
   - 録画は撮らない(個人開発なので、画像と動作確認で足りる。2026-11-28 作業者が決定)
   - 画像に作業者の本物の記録を写さない。seed や作り物のデータで撮る
   - 画面の無い変更のとき: 手元でコマンドを実際に流し、結果を確かめる
   - 途中で軽く動くかを確かめるスモークテストは、品質の手順の前でも、いつでもしてよい

### `/code-review` と `/security-review` は Skill ツールで起動する(代替は禁止。回さないのは、上の段の決まりで外したときだけ)

番が来たら Skill ツールで起動する(メインセッションが Fable のときだけ `orchestration` skill を参照)。
例: `Skill(skill="code-review")`、`Skill(skill="security-review")`

指摘は、次の基準で直すかを決める。
取り入れるのは、クリティカルな物と意味のある物だけ。こじつけややりすぎは取り入れない(2026-11-28 作業者が決定。`/code-review`、`rails-simplifier`、`/self-review`、`/security-review`、`design-process` の敵対的レビューのどれにも当てはめる)。

| 分け方 | 当たる物 | 扱い |
|---|---|---|
| クリティカル | 正しさ(バグ)、セキュリティ、データを失う恐れ | 直す |
| 意味がある | テストの不足、決めた要件や規約との食い違い | 直す |
| こじつけ | 起きる道筋が、今の使い方(使う人は作業者1人、端末はスマホと PC のブラウザ)に無い | 直さない |
| やりすぎ | 今の要件に無い機能や仕組みを足す | 直さない。要るなら WANT か別の issue へ |
| その他 | 好みの違い、一時的なコスト、別の issue で扱うもの | 直さない |

こじつけとやりすぎは、作業者に問いとして出さない。PR 本文や報告には、件数と1行の理由だけを書く。

**Why**: AI のレビューは、こじつけややりすぎの指摘を混ぜてきやすい。一方で、クリティカルな物や意味のある物も拾ってくれるので、そこだけを取り入れる。

ふだんは、基準による推奨を添えて一覧を作業者に見せ、作業者が決めてから直す。
PR の作成まで任されているときは、Claude が基準で決めて直す(「設計の後、PR の作成まで任されたとき」)。
どちらでも、直さなかったものは理由と一緒に PR 本文の「直さなかった指摘」に書く。

**他のレビュー手段で代替しない。スキップもしない。**「軽微だから」も理由にならない。

**Why**: レビューを飛ばして PR の動作確認まで進むと、後から `/code-review` を回す → 指摘でコードが変わる → 動作確認をやり直す、の二度手間になる。PR の前にレビューを終えれば一度で済む。

### サブエージェント dispatch 時の運用

- サブエージェントは**実装のみ**担当し、**commit しない**
- commit は親エージェントが、commit の前の手順(lint、test)を回してから行う

### 共通事項

**頻発する逸脱**: ① 該当 workflow を「軽微だから不要」とスキップする / ② skill(`/code-review` 等)を呼ばず Claude が自前で代替する。いずれも禁止。

- 定義外の理由でスキップした場合(例: markdown だけの変更で lint / test / security をスキップ)は、commit message または報告で**理由付きで明示**する
- **skill の手動代替は完全禁止**: `/code-review` などの skill を呼ばずに、Claude が自前で「バグレビュー」「DRY 化レビュー」「効率化提案」を行わない

### `bin/ci`(PR を作る直前と、PR を出した後の大きい修正の push 前)

品質の手順を終えたら、最後に `docker compose exec web bin/ci` を回し、全部が通ってから PR を作る(push する)。
`bin/ci` には、lint、型の検査、RSpec、vitest、セキュリティの確かめがまとまっている(中身は `config/ci.rb`。何を入れるかは #3 で決める)。
GitHub Actions が無いので、ここで落ちたものは誰も止めない。通らないまま PR を出さない。

## 設計の後、PR の作成まで任されたとき

作業者が goal コマンドなどで、設計の後の実装から PR の作成までを任せたときの進め方。
任せる指示は、`design-process` の「設計が終わったら、goal に渡すファイルを作る」で作ったファイルか、作業者の明示の言葉で受ける。

- 作業者に聞かずに、実装 → commit → 品質の手順 → 指摘の対応 → push → PR の作成まで進める。この指示があるときは、push と PR の作成を明示の指示があったものとして扱う
- 品質の手順の指摘は、Claude が基準(「`/code-review` と `/security-review` は Skill ツールで起動する」)で決める。直す側に当たるのに直さなかった物は、PR 本文の「直さなかった指摘」の「判断が要る物」に書き、作業者の判断に回す
- 別の issue で扱うものは、その issue にコメントで残す(コメントの本文は PR 本文にも書く)
- 設計書や作業者の決定に無く、Claude が自分で判断したこと(値の補い方、境界の扱い、ハーネスの解釈など)は、PR 本文の「Claude が判断したこと」と最後の報告に列挙する
- PR を作る直前に、issue の完了条件を1つずつコード、テスト、動作確認と照らし、満たしたものに issue の本文でチェックを付ける。本文は `gh api` で取り直し、空なら止まる(作業者が直した所を残す)。満たせないものは、理由と一緒に PR 本文と最後の報告に書く

### 止まるとき

次のときだけ止まり、何が起きたか、何を決めてほしいかを伝える。

- 設計書で決めていない、データの形、保存先、ログイン、同期、外部とのつなぎ方の判断が要る
- 設計書と食い違う判断が要る
- 権限で拒否された、または環境の都合で進めない。別のやり方で同じことをしようとせず、作業者に打ってほしいコマンドと理由を伝えて頼む
- 同じ失敗が3回続いた

## Dependabot の更新 PR

Dependabot は週1回、gem、npm、Docker の土台の更新 PR を作り、作業者を担当者にする(設定は `.github/dependabot.yml`)。
作業者に「Dependabot の PR #N を確かめて」と頼まれたら、Claude が下の手順で確かめて報告する。
merge は作業者がする。

### merge の前に確かめる手順

1. 新しい worktree で、`gh pr checkout <N>` で PR のブランチを取る。worktree ごとに Docker のボリュームが分かれるので、初回は gem と npm を全部入れ直し、数分かかる
2. `Dockerfile.dev` が変わる PR では、`docker compose build web` でイメージを作り直す
3. `docker compose run --rm -T web bash -c "npm ci && bin/ci"` を回す
   - `docker compose up` で起動せず、`run` で使い捨てのコンテナを立てる。ほかの worktree のコンテナが同じ番号のポートを使っていると、`up` は起動に失敗するため(`run` はポートを開けない)
   - `npm ci` は、npm の依存を入れ直す。`bin/ci` は gem しか入れ直さないので、これを飛ばすと、古い版のままテストが通ってしまう
4. 更新の種類ごとに、次を足して確かめる

| 更新の種類 | 足して確かめること |
|---|---|
| minor と patch のまとめ | 無し(`bin/ci` が通れば足りる) |
| major | 変更点(リリースノートや CHANGELOG)を読み、影響がある画面や機能を手元で試す |
| Node の major | 偶数の版(長期サポートになる版)だけを merge する。奇数の版の PR は、半年ほどでサポートが切れるので閉じる |
| Ruby と Node の土台 | 下の「版のそろえ方」の commit を足し、`docker build -t daily_harness .` で本番のイメージも作れることを見る(`bin/ci` は開発用のイメージの中で回るので、本番の `Dockerfile` を試さない) |

報告には、`bin/ci` の結果と、足して試したことを書く。

### 版のそろえ方

Dependabot は、`FROM` の行に文字で書いたイメージの版しか上げない。
同じ版を書いた残りの場所は、更新 PR のブランチに commit を足してそろえる。

| 版 | Dependabot が上げる所 | 手でそろえる所 |
|---|---|---|
| Ruby | `Dockerfile.dev` の `FROM ruby:` | `.ruby-version`、`Dockerfile` の `ARG RUBY_VERSION`(#4 で `FROM` に文字で書くまで) |
| Node | `Dockerfile.dev` の `FROM node:` | `package.json` の engines。直した後に `docker compose run --rm -T web npm install --package-lock-only` で `package-lock.json` にも写す |

足した commit の push は、ほかの push と同じく作業者の指示を受けてから行う(下の「remote mutation は明示許可制」)。
Dependabot は、ほかの人が commit を足した PR を自動で作り直さなくなる。
その後に `main` とぶつかったら、手で直す。

## remote mutation は明示許可制

独断禁止: `git push` / `--force` / branch 削除 / tag 作成 / PR の作成、merge、close / Issue の作成と close(作る前にタイトルと本文を見せて確認を取る)
独断 OK: read-only 系(`git fetch` / `git pull` / `git status` / `gh pr view` / `gh issue view` など)

### push は「明示指示があったとき」のみ

**頻発する逸脱**: commit を積むたびに自発的に push してしまう。これは禁止。複数 commit をローカルに積み、「push して」の指示が来たタイミングでまとめて push する。
push するときはブランチ名を明示する(`git push -u origin <ブランチ名>`)。

### 権限で拒否されたコマンドを迂回しない

**頻発する逸脱**: 拒否されたコマンドを別手段で実現してしまう(`git reset --hard` 拒否 → `git switch --detach` + `cherry-pick` など)。これは禁止。
拒否は「影響が大きいので人間が確認する」ためのガードで、迂回すると仕組みの意味が消える。
拒否されたら (1) 何をしようとしたか (2) なぜ必要か (3) 作業者が打つべきコマンド を提示して止まる。「等価だから」「より安全側だから」は迂回の理由にならない。

## Definition of Done

- 実装＋ローカルでの主要な流れ(golden path)の手動確認
- lint と test が通る
- `bin/ci` が通る(PR を作る直前)
- PR を作る直前の品質の手順を実施済み
- issue の完了条件を1つずつ照らし、満たしたものに issue の本文でチェックを付けた
- マイグレーションがあれば reversible
- 関連 docs 更新済み
- PR は **ready for review** で出す(Draft で先に出さない)

## PR を作る場合

### PR 本文の書き方

- **端的に**。実装詳細はコードと commit message に任せ、本文には「コードを見ても分からないこと」だけを書く
- 構成(日本語):
  1. **機能サマリ**: 何ができるようになったか(1〜3 行)
  2. **動機・背景**: なぜやるのか、関連する issue / 仕様(1〜3 行＋リンク)
  3. **動作確認手順**: 作業者が自分で確かめるための、具体の手順。Claude が確かめた結果の報告とは別に書く
     - 画面があるとき: 画面ごとに URL、操作、期待する結果
     - 画面の無い変更のとき: ターミナルで打つコマンドと、期待する出力
     - 書いたコマンドは、PR に載せる前に Claude が手元で打ち、書いたとおりの結果になることを確かめる
  3a. **Claude が確かめたこと**: Claude が品質の手順の最後に行った動作確認の結果
  3b. **画像**(画面を変えたときで、載せると分かりやすいとき。任意)
  3c. **レビュー**: 品質の手順で回した段(全部か、軽い段か)と、`bin/ci` の結果
  4. **関連 issue リンク**: `closes #N` / `refs #N`
  5. **Claude が判断したこと**(PR の作成まで任されたとき)
  6. **直さなかった指摘**: 2つに分ける
     - **判断が要る物**: 基準で直す側に当たるのに、直さなかった物。本文にそのまま書く。無ければ「無し」と書く
     - **それ以外**: 好みの違い、一時的なコスト、別の issue で扱う物。`<details>` で折りたたむ

### PR に画像を載せる

載せるのは任意。載せるときは、`gh` の `--attach` で GitHub に上げ、本文に埋め込む(`gh pr edit --help` に `--attach` が無ければ、作業者に `brew upgrade gh` を頼んで止まる)。
画像は `docs/local/pr-images/<PR番号>/` に置く。

1. 本文の載せたい所に、手元の画像のパスで書く。例: `![手順3: 保存した後の一覧](docs/local/pr-images/12/03-saved.png)`
2. リポジトリの直下で `gh pr edit <N> --attach <パス>` を打つ(`--attach` を重ねる)。`--body` や `--body-file` は付けない。付けなければ今の本文が残り、本文の中の同じパスだけが、上げた画像の URL に置き換わる
3. `gh pr view <N> --json body` で、手元のパスが残っていないか(URL に置き換わったか)を確かめる

### PR 本文の更新は全文置換しない

PR 本文は GitHub の画面で直接推敲されることがある。全文置換すると、その編集がすべて消える。

- 更新前に必ず `gh pr view <N> --json body` で現在の本文を取得し、Claude が最後に設定した内容と差分があれば「人が編集した」とみなす
  - 取った本文が空、またはコマンドが失敗したら、そこで止まる。空の本文を元に作り直すと、本文が消える
- 差分があるときは全文置換せず、変更したい箇所だけを提案するか、人の編集を保ったまま部分的に反映する

## PR レビュー対応

### 1. コメントごとにコミットを分ける

**1 レビューコメント = 1 commit** が原則。類似 / 同一意図のコメント群は 1 commit にまとめてよい。

### 2. コメント返信のフォーマット

```
<commit sha 7 桁> で修正しました。

<修正内容の詳細>
<変更の意図 / 採用しなかった案がある場合はその理由>
```

「修正しました。」だけの返信は書かない。
