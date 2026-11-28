#!/bin/sh
# このプロジェクトのセッション開始時だけ、i-have-adhd プラグインのルール本文を読み込ませる。
# 失敗してもセッション開始は止めない。
p=$(node -e 'const d=require(process.env.HOME+"/.claude/plugins/installed_plugins.json");const e=(d.plugins||d)["i-have-adhd@i-have-adhd"];if(e&&e[0])console.log(e[0].installPath)' 2>/dev/null) || exit 0
f="$p/skills/i-have-adhd/SKILL.md"
[ -f "$f" ] || exit 0
printf 'ADHD MODE ACTIVE (daily-harness only). The ruleset below applies to every response. "stop adhd mode" turns it off for this session.\n\n'
awk 'NR == 1 && /^---[[:space:]]*$/ { fm = 1; next } fm && /^---[[:space:]]*$/ { fm = 0; next } !fm' "$f"
exit 0
