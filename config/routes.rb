Rails.application.routes.draw do
  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # API と Rails の仕組みの道以外の、HTML の GET は全部、画面の土台を返す(React の画面の URL を開き直せるようにする)。
  # 末尾の / まで含めて比べ、/apiary のような画面の URL を外さないようにする
  spa_excluded = ->(path) { %w[/api/ /rails/].any? { |prefix| path.start_with?(prefix) } }

  root "spa#index"
  get "*path", to: "spa#index", format: false, constraints: ->(req) {
    req.format.html? && !spa_excluded.call(req.path)
  }
end
