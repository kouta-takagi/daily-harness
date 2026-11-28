# Be sure to restart your server when you modify this file.

# Define an application-wide content security policy.
# See the Securing Rails Applications Guide for more information:
# https://guides.rubyonrails.org/security.html#content-security-policy-header

# 外から読むものが無いので、出どころは自分のサイトだけにする。要るものが出たら、その出どころだけを足す
Rails.application.configure do
  config.content_security_policy do |policy|
    policy.default_src :self
    policy.font_src    :self, :data
    policy.img_src     :self, :data
    policy.object_src  :none
    policy.script_src  :self
    # toast の部品(sonner)は nonce を受けずに style を差し込むので、その CSS だけをハッシュで許す。
    # 空の style を足してから中身を入れるので、空の中身のハッシュも許す(空の style は何も効かない)。
    # sonner の版を上げて CSS が変わると、CSP の spec が落ちる
    policy.style_src   :self,
      "'sha256-StEaX+se6YS7pqjzrzMIA0KaX9zF/8zAhvQXZAe5epY='",
      "'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='"

    # 開発だけ、Vite の開発サーバーから書き換えの知らせ(WebSocket)を受け取る。ポートは worktree ごとに変わる
    policy.connect_src :self, "ws://localhost:#{ViteRuby.config.port}" if Rails.env.development?
  end

  # nonce はリクエストごとに作る。セッションから作ると、Cookie をまだ持たない初めてのアクセスで空になり、JS と CSS が止まる
  config.content_security_policy_nonce_generator = ->(_request) { SecureRandom.base64(16) }
  config.content_security_policy_nonce_directives = %w[script-src style-src]
end
