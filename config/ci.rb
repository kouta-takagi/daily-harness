# Run using bin/ci

CI.run do
  # web コンテナは development で動くので、test の DB には RAILS_ENV=test を付ける
  step "Setup: gems", "bundle check || bundle install"
  step "Setup: test database", "RAILS_ENV=test bin/rails db:test:prepare"

  step "Style: Ruby", "bin/rubocop"
  step "Style: JS (ESLint)", "npm run lint"
  step "Type: TypeScript", "npm run typecheck"

  # request spec が画面の土台を返すときに、Vite の test 用の出力を読む。変更が無ければ作り直さない
  step "Build: Vite (test)", "RAILS_ENV=test bin/vite build"
  step "Test: RSpec", "RAILS_ENV=test bin/rspec"
  step "Test: Vitest", "npm test"

  # 脆弱性が出たら、版を上げて直す。直した版が無く、このアプリの使い方では突かれないときだけ、
  # config/bundler-audit.yml か config/npm-audit.yml に1件ずつ、理由と一緒に書いて許す。
  # --update で脆弱性の台帳を取り直す
  step "Security: Gem audit", "bin/bundler-audit check --update"
  step "Security: npm audit", "bin/npm-audit"
  step "Security: Brakeman code analysis", "bin/brakeman --quiet --no-pager --exit-on-warn --exit-on-error"
end
