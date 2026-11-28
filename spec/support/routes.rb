# 経路を読む前に Devise が warden を設定すると、パスワードでログインを試す仕組みが空のままになる(Rails 8.1 は経路を遅れて読む)。
# テストでは最初に経路を読んでおく
RSpec.configure do |config|
  config.before(:suite) { Rails.application.reload_routes_unless_loaded }
end
