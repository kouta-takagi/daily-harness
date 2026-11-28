# ログインの回数の上限は cache に数を置くので、例ごとに数を消す
RSpec.configure do |config|
  config.before { Rails.cache.clear }
end
