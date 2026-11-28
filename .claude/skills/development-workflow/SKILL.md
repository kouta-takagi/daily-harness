---
name: development-workflow
description: Use when about to commit code, push, open or update a PR, write a PR body, respond to PR review comments, or run /code-review:code-review in daily-harness. Defines when to run checks (lint and tests before every commit; the quality pass once right before opening a PR, and again only before pushing large post-PR fixes; light PRs run /code-review only, PRs touching data model, storage, sign-in/sync, external APIs or personal data also run /self-review and /security-review), branch strategy, Definition of Done, remote-mutation rules, PR body structure, and review-response format. Never commit or open a PR without consulting this skill.
---

# 開発ワークフロー

commit / push / PR 作成と編集 / レビュー対応 / `/code-review:code-review` 実行時のルール集。
別のプロジェクトの運用を、個人開発向けに移植したもの。

> 技術スタックが決まったら、「commit の前(毎回)」の lint と test のコマンドを書き足す。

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
| PR を作る直前(1回) | 下の「品質の手順」(PR の中身で、回す段が決まる) |
| PR を出した後の修正 | 大きい修正のときだけ、push の前に「品質の手順」をもう一度(下の線引き) |

PR を作る前の commit では、品質の手順を回さずに commit を積んでよい。
品質の手順は、実装が全部終わった後に、PR に入る変更全体に対して回す。

PR を出した後の修正で、次のどれかに当たるときは、push の前に品質の手順をもう一度回す。

- 新しいファイル(モデル、画面、migration など)を足す
- データの形、保存先、ログイン、同期、外部 API の呼び出しを変える
- 処理の流れを変える(条件分岐やメソッドの分け方を変える)

当たらない小さい修正(文言、名前、数行の直し、テストの追加だけ)は、lint と test だけで push してよい。
迷うときは作業者に聞く。

### commit の前(毎回)

1. **lint**: (スタック決定後に書く)
2. **test**(関連するテスト): (スタック決定後に書く)
3. **stage の中身**: `git add` の後、commit の直前に `git diff --cached --name-status` を打ち、この commit に入れるファイルだけが並んでいるかを見る。前に `git mv`、`git rm` したファイル(`R`、`D`)が残っていれば、それを入れる commit まで外しておく

### 品質の手順(PR を作る直前と、PR を出した後の大きい修正の push 前)

PR の中身で、回す手順を2段に分ける。

| PR の中身 | 回す手順(下の番号) |
|---|---|
| データの形、保存先、ログイン、同期、外部 API の呼び出し、個人情報の扱いのどれかに触る | 全部(1〜5) |
| それ以外(画面を足す、見た目、文言など) | 1、4、5。2〜3 は回さない |

迷うときは全部を回す。どちらの段にしたかを、PR 本文の「レビュー」に書く。

1. **`/code-review`**: バグ検出と品質クリーンアップのレビュー。Skill ツールから起動する(下記)。effort は付けず、デフォルトで回す(メインセッションが Fable のときだけ `orchestration` に従う)
   - 差分が大きい PR(目安は 1,500 行)は、領域ごとに分けて回す。1回に見る差分が大きいと、AI のレビューが粗くなるため
2. **`/self-review`**(重い段): このリポジトリ固有の観点のセルフレビュー。`/code-review` とは観点が違う別物で、代替にならない
3. **`/security-review`**(重い段): ブランチの変更全体のセキュリティのレビュー。Skill ツールから起動する(下記)
4. 指摘を直したら、lint と test をもう一度回してから commit する
5. **動作確認**: 品質の手順で直し終えた最後に、実際に動かして確かめる(直す前に確かめると、直した後にやり直しになるため)
   - 画面を変えたとき: Playwright でブラウザから主要な流れ(golden path)を操作する。主要な流れの画面を撮り、同じ流れを録画もして、`docs/local/pr-images/<PR番号>/` に保存し、PR の本文に載せる(下の「PR に画像と録画を載せる」)。撮った画像は、見た目の崩れも見る
   - 画像と録画に作業者の本物の記録を写さない。seed や作り物のデータで撮る
   - 画面の無い変更のとき: 手元でコマンドを実際に流し、結果を確かめる
   - 途中で軽く動くかを確かめるスモークテストは、品質の手順の前でも、いつでもしてよい

### `/code-review` と `/security-review` は Skill ツールで起動する(代替は禁止。回さないのは、上の段の決まりで外したときだけ)

番が来たら Skill ツールで起動する(メインセッションが Fable のときだけ `orchestration` skill を参照)。
例: `Skill(skill="code-review")`、`Skill(skill="security-review")`

指摘は、次の基準で直すかを決める。
正しさ、セキュリティ、データを失う恐れ、テストの不足は直す。
好みの違い、一時的なコスト、別の issue で扱うものは直さない。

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
- PR を作る直前の品質の手順を実施済み
- 画面を変えた PR は、画像と録画を `gh pr edit --attach` で本文に載せた(手順は「PR に画像と録画を載せる」)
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
  3b. **画像と録画**(画面を変えたとき)
  4. **関連 issue リンク**: `closes #N` / `refs #N`
  5. **Claude が判断したこと**(PR の作成まで任されたとき)
  6. **直さなかった指摘**: 2つに分ける
     - **判断が要る物**: 基準で直す側に当たるのに、直さなかった物。本文にそのまま書く。無ければ「無し」と書く
     - **それ以外**: 好みの違い、一時的なコスト、別の issue で扱う物。`<details>` で折りたたむ

### PR に画像と録画を載せる

画像と録画は `gh` の `--attach` で GitHub に上げ、本文に埋め込む(`gh pr edit --help` に `--attach` が無ければ、作業者に `brew upgrade gh` を頼んで止まる)。

1. 本文の載せたい所に、手元の画像のパスで書く。例: `![手順3: 保存した後の一覧](docs/local/pr-images/12/03-saved.png)`
2. リポジトリの直下で `gh pr edit <N> --attach <パス>` を打つ(`--attach` を重ねる)。`--body` や `--body-file` は付けない。付けなければ今の本文が残り、本文の中の同じパスだけが、上げた画像の URL に置き換わる
3. `gh pr view <N> --json body` で、手元のパスが残っていないか(URL に置き換わったか)を確かめる

#### 録画の撮り方

主要な流れを、1つの流れにつき1本撮る。
Playwright MCP の `browser_run_code_unsafe` で、録画を付けた別のコンテキストを開き、その中で操作する。

```js
async (page) => {
  const ctx = await page.context().browser().newContext({
    recordVideo: { dir: "docs/local/pr-images/<PR番号>/video", size: { width: 1280, height: 800 } },
    viewport: { width: 1280, height: 800 },
  });
  const p = await ctx.newPage();
  // ここで流れを操作する。人が追えるよう、操作の間に p.waitForTimeout(800) ほど待つ
  const video = p.video();
  await ctx.close();
  return await video.path();
}
```

- 撮った後、`ls -la` でファイルがあり、0 バイトでないことを確かめてから「撮れた」と言う。`video.path()` は、録画に失敗してもパスを返す
- ファイルができないときは、Playwright MCP の版に合う ffmpeg が無い。MCP の Playwright の版を調べ(`grep '"version"' ~/.npm/_npx/*/node_modules/playwright-core/package.json`)、作業者に `npx playwright@<その版> install ffmpeg` を打ってもらう
- 1本は1つの流れに絞り、30秒ほどに収める(GitHub に上げられる大きさに上限があるため)
- 本文には画像と同じく `![名前](パス)` の形で書いて `--attach` で上げる。上げた後に本文を取り直し、リンクの形になっていたら、録画の行を「URL だけの行」(前後を空行にし、箇条書きの中に入れない)に直す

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

## plugin `/code-review:code-review` の動作デフォルト

1. **PR への自動投稿禁止**: `gh pr comment` / `gh pr review --comment` 等で PR に書き込まない。結果は会話にのみ出す。投稿は明示指示があるときだけ
2. **信頼度 80 未満の切り捨ては許容**: 公式 plugin のデフォルトに従う
3. **信頼度スコアは必ず表示**: 残った各 finding に公式 rubric のスコアを付けて出す
