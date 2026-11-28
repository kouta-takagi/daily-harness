---
name: orchestration
description: Use at the start of any implementation or research task in daily-harness when the main session runs on a high-cost model (Fable). Defines the delegation policy; the main loop orchestrates while subagents (Sonnet by default, Opus for complex parts) do the hands-on work, and subagents never commit. Also defines Fable-only quality-pass overrides; /code-review effort medium (never high), review subagents explicitly on Sonnet. Skip when the main session already runs on Sonnet/Opus.
---

# オーケストレーション体制(メインセッションが Fable の場合)

- **メインループはオーケストレーションに専念する**: タスクの分解、委譲、結果の検証と統合、品質判断、作業者との対話。**実装も調査も**、実働のあるタスクはサブエージェントに委譲する(既定 Sonnet、複雑な難所は Opus)。トークン節約のため
- 委譲の線引き: 数ファイルの読み書きで済む小粒な作業は、委譲のオーバーヘッド(起動と文脈の伝達)が上回るので、メインループが直接行ってよい。迷ったら委譲
- サブエージェントは commit しない(commit は親エージェントが行う。品質の手順を回す時点は `development-workflow` skill 参照)

## 品質の手順の Fable 上書き

`development-workflow` skill より優先する。メインセッションが Fable のときのみ適用する。

- `/code-review` の effort は `medium` を args で明示する(例: `Skill(skill="code-review", args="medium")`)。`high` はトークン過大のため使わない
- レビュー用サブエージェント(built-in の `/code-review`、plugin の `/code-review:code-review` とも)は Sonnet を明示する(複雑な差分のみ Opus)。既定ではメインセッションと同じモデル(Fable)を継承するため
