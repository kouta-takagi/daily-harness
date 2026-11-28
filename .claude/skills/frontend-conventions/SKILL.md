---
name: frontend-conventions
description: Use when writing or editing the React screens under app/javascript/ in daily-harness (**/*.{ts,tsx}). Enforces frontend conventions; all /api/* calls go through shared/api/client.ts via TanStack Query (no raw fetch + useEffect + useState), queryKey factories in features/<domain>/lib/queryKeys.ts, useMutation with mutate + callbacks, enabled guard with Number.isInteger for ids, features/<domain>/{components,hooks,lib} with an index.ts, pages/ for routes, ROUTES constant for paths, snake_case keys exactly as Rails returns them (no case conversion), shadcn/ui parts in shared/ui, success notices as sonner toasts and errors as banners (never toast), zod + react-hook-form, phone-first layout, no dangerouslySetInnerHTML, CSP-aware, and full-page navigation after login/logout.
---

# 画面(React)の規約

carat と、そこから移した仕事のリポジトリの規約を、個人開発向けに移植したもの。
キー名と JSON の形は仕事のリポジトリに、それ以外の多くは carat に合わせた。

例に出す機能やモデルの名前(`want`、`Want` など)は説明のための仮のもので、実際の名前は各 issue のデータ設計で決める。

## 構成

- React 19、React Router、TypeScript(strict)、Vite(vite_rails)
- shadcn/ui の部品(`shared/ui/`)と Tailwind CSS
- TanStack Query(サーバーのデータ)、react-hook-form と zod(フォーム)、sonner(成功の知らせ)
- 見た目は、画面のモックの2版目に合わせる: https://claude.ai/artifact/EGXEt1zY2JDfmp65dzpTkt 。色は `styles/application.css` の変数に置き、全部の画面で同じにする

## ディレクトリ

```
app/javascript/
  entrypoints/application.tsx   入口。#root に App を描く
  app/App.tsx                   画面の切り替え(URL と画面の対応)
  app/routes.ts                 画面の URL の定数 ROUTES
  pages/                        URL ごとの画面(XxxPage.tsx)
  features/<domain>/            機能ごと。中は components/、hooks/、lib/ だけ。外へは index.ts から出す
    lib/api.ts                  apiClient を呼ぶ関数
    lib/queryKeys.ts            queryKey の factory
    lib/schema.ts               zod の入力の検証
    lib/types.ts                API の返事の型(Rails の jbuilder と同じキー)
    hooks/useXxx.ts             TanStack Query を包む
  shared/                       2つ以上の機能で使うもの(api、layout、ui、flash、hooks)
  styles/application.css
```

- `<domain>` は `GLOSSARY.md` の言葉に合わせた機能の名前にする(`utils/`、`helpers/` のような名前は禁止)
- `pages/` からは `@/features/<domain>` の index から import する
- 1つの機能でしか使わないものは、`shared/` に上げない
- 部品は PascalCase の `.tsx` で、名前付きの export(`export function XxxPage`)。shadcn/ui の部品のファイルだけは kebab-case
- 画面の URL は `app/routes.ts` の `ROUTES` を通す(直書き禁止)

## スマホを先に作る

スマホのブラウザ(ホーム画面に追加して使う)と PC の両方で使う(親 issue #1)。

- 画面はスマホの幅(375px)で先に組み、PC の幅は Tailwind の `md:` 以上で足す
- 押す所は指で押せる大きさにする(高さ 44px 以上を目安)
- 毎日書く画面では、操作の数を増やさない(本の振り返りは数分で書けることが前提)

## 画面の文

- 画面に出す説明の文(見出しの説明、確かめの窓、知らせ)が2文以上なら、1文ごとに改行する。1つの文字列なら `\n` で区切り、`whitespace-pre-line` で出す
- 画面の言葉は `GLOSSARY.md` に合わせる(「タスク」ではなく「やりたいこと」、「削除」ではなく「しまう」など)

## shadcn/ui の部品を足すとき

- `npx shadcn@latest add <部品>` で `shared/ui/` に写す(設定は `components.json`)
- 写す前に `--dry-run` で、上書きされるファイルを確かめる。色などを直した部品は上書きしない

## API の呼び方

- `/api/*` は、必ず `shared/api/client.ts` の関数を通す。CSRF トークン、ログインが切れたときの移動、エラーの取り出しが、ここに集まっている。`fetch` を直接呼ぶと抜ける
- GET は `useQuery`、それ以外は `useMutation`。`fetch` と `useEffect` と `useState` で取ってくる書き方はしない
- サーバーが持っているデータは TanStack Query に、持っていないデータ(モーダルの開閉、タブ、入力の途中)は `useState` か react-hook-form に置く

### queryKey の factory

queryKey は `features/<domain>/lib/queryKeys.ts` の factory から作る。配列を hook に直書きしない(`useQuery` と `invalidateQueries` が別々にキーを書くと、片方だけ直したときに食い違いに気づけない)。

```ts
// features/want/lib/queryKeys.ts
export const wantKeys = {
  all: ['wants'] as const,
  lists: () => [...wantKeys.all, 'list'] as const,
  details: () => [...wantKeys.all, 'detail'] as const,
  detail: (id: number | undefined) => [...wantKeys.details(), id] as const,
};
```

- 無効化は、既定では factory の一番上(`wantKeys.all`)にする。枝を選ぶのは、なぜその枝かを、すぐ上のコメント1〜2行で書けるときだけ
- サーバーが別の機能の値を焼き込んで返すとき(日報の返事にやりたいことの名前が入っている、など)は、そちらのキャッシュも無効化する。引数なしの `invalidateQueries()` には逃げない
- 保存の返事がそのままキャッシュの形なら `setQueryData` を使う(invalidate だけだと、取り直すまで保存前の値が一度見える)

### mutation

- `mutate(values, { onSuccess })` を第一に使う。`mutateAsync` は Promise を組み合わせるときだけ(そのときは try/catch で捕まえる)
- 全部の呼び出しで要る処理(invalidate など)は hook の `useMutation` に、その画面だけの処理(移動、フォームのリセット、toast)は `mutate` の callback に書く

### id で取るとき

URL や props から受けた id で取るときは、`enabled: Number.isInteger(id)` で止める。

- `id != null` は使わない。`Number(useParams().id)` は変換に失敗すると NaN を返し、NaN は `!= null` を通るので、`/api/wants/NaN` に飛ぶ
- `Number.isFinite` も使わない(小数を通す)

## キー名

- **API の返事は、Rails が返す snake_case のまま読み、送るときも snake_case で送る。変換しない。** 型(`lib/types.ts`)も snake_case で書く
- 自分で作る変数、関数、部品の名前は、JS のふつうの書き方(camelCase、PascalCase)にする

## エラーと知らせの出し方

| 出どころ | 出し方 |
|---|---|
| 送る前の入力の検証(zod) | 欄の下(shadcn の `FormMessage`) |
| mutation の失敗 | フォームかページの上の帯(`MutationFlashMessage` に `isError`、`error`、`reset` を渡す) |
| query の失敗 | ページの中身の代わりに帯(`FlashMessage` に `extractErrorMessages(error)` を渡す) |
| 成功 | `toast.success`(sonner)。数秒で消える |
| 401 | `shared/api/client.ts` がログインの画面へ移す |

- **成功は toast、エラーは帯で出す。** 分ける基準は「消えても困らないか」。成功は読まなくても困らない。エラーは読み終わる前に消えると困るので、閉じるまで残す
- **サーバーのエラーを toast で出さない。** 中身の無いエラー(通信の失敗など)も同じ
- mutation のエラーを `useState` で別に持たない。`mutation.error` を直接読む
- サーバーの入力の誤りは `{ "errors": [...] }` で返る。文言はサーバーのものをそのまま出し、画面で作り直さない
- 「読み込み中」と「エラー無しでデータが空」は分けて扱う(空を読み込み中に混ぜると、異常のときに回り続けて抜けられない)

## フォーム

- react-hook-form と zod と shadcn/ui の `Form` の部品で書く
- 入力の欄には `autoComplete` と `maxLength` を付ける(パスワードは 72、メールアドレスは 254)
- zod で、model の検証と同じ確かめを書く(空、長さ、形、範囲、重なり)。送る前に欄が赤くなり、react-hook-form が最初の誤りの欄へフォーカスする
  - 文言は `config/locales/ja.yml` から組み立てた、サーバーと同じ文にする
  - 上限の数と文言は model と2か所になるので、model を変えたら schema も直す
- 画面に出していない欄は確かめない(誤りになると、文言もフォーカスする欄も無く、保存が黙って止まる)
- 必須の欄はラベルの末尾に ` *` を付ける。任意の欄は無印にし、「(任意)」とは書かない

## 登録と編集の画面の形

- 一覧と登録、編集を、別のページに分けるか、モーダル(shadcn の Dialog)で開くかは、画面ごとに決める。一覧を見たまま操作できるほうが使いやすい画面ではモーダルを使う
- モーダルのフォームは、`DialogContent` の中に置く部品に分け、開くたびに作り直す(`defaultValues` だけで初期値が入る)。開いたときに `useEffect` で `form.reset` しない(最初の描画で前の値が見えるため)

## ページごと移るとき

- ログイン画面を React で作るとき(作り方は #5 で決める)は、ログイン、ログアウト、パスワードの変更の後に、サーバーが返す `redirect_url` へ、`shared/lib/navigation.ts` の関数でページごと移る。`window.location` に直接渡さない(同じサイトかを確かめずに移ると、外のサイトへ送られる穴になる)。ログインで CSRF トークンが作り直されるため、React の中で移ると、次の送信が古いトークンで断られる
- React の画面どうしは `react-router` の `Link` で移る

## 画面を開いてよいか

- 画面を開いてよいかは、Rails が画面の土台を返す前に Devise の門番で決める(`rails-coding-philosophy`)。React の側でログインを確かめて画面を隠す書き方を、守りにしない
- React の中で `Link` で移ったときは、画面の門番を通らない。そのため、画面が呼ぶ API には必ず門番を付ける

## 新しい npm を足すとき

足す前に次を調べ、PR 本文に書く。

- 自分で書くと何行くらいか(数十行で済むなら書く)
- 依存がいくつ増えるか(`package-lock.json` の増えた数)
- install のときに動くスクリプトがあるか(lockfile の `hasInstallScript`)
- 誰が、どれだけ頻繁に出しているか(放置されていないか)
- `npm audit` が通るか

入れるのは、公開から7日たった版だけにする(乗っ取られた版は、たいてい数日のうちに見つかって消されるため)。
版を決め打ちで入れ(`npm install --save-exact パッケージ@版`)、増えた依存すべての公開日を確かめる。7日たっていない依存があれば、一つ前の版にする。

## 安全

- **`dangerouslySetInnerHTML` を使わない。** React の自動エスケープに委ねる。サーバーや利用者から来た文字列を `innerHTML` で入れない
- CSP は有効(script と style は自分のサイトと nonce だけ)。外部の CDN から読まない。ライブラリは npm で入れる
- Radix の一部の部品(Select、Dialog など)と sonner は、実行時に `<style>` を差し込むことがある。使うときは、本番のビルドで CSP に止められないかを開発者ツールで確かめる。Dialog は、入口で get-nonce に nonce を渡せば止められない
