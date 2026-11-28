Rails.application.routes.draw do
  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Devise の道は作らず、ログインの画面とログインの API だけを足す。
  # 新規登録とパスワードの再設定は、メールの送信サービスを入れるまで持たない
  devise_for :users, skip: :all
  devise_scope :user do
    get "login", to: "users/sessions#new", as: :new_user_session
    scope :api, defaults: { format: :json } do
      resource :session, only: %i[create destroy], controller: "users/sessions", as: :user_session
    end
  end

  namespace :api, defaults: { format: :json } do
    resources :todo_groups, only: %i[index create update] do
      resource :paste, only: :create, module: :todo_groups
    end
    resources :todos, only: %i[index show create update] do
      scope module: :todos do
        resource :archive, only: :create
        resources :daily_report_todos, only: :index
      end
    end
    resources :completed_todos, only: :index
    resources :strategies, only: %i[index show create update] do
      scope module: :strategies do
        resource :archive, only: :create
        resource :usage, only: :show
      end
    end
    resources :daily_reports, only: %i[index show update], param: :date do
      scope module: :daily_reports do
        resources :todos, only: %i[create update destroy] do
          resource :position, only: :update
        end
        resources :strategies, only: %i[create update destroy]
        resource :next_day, only: :create
      end
    end
  end

  # API と Rails の仕組みの道以外の、HTML の GET は全部、画面の土台を返す(React の画面の URL を開き直せるようにする)。
  # 末尾の / まで含めて比べ、/apiary のような画面の URL を外さないようにする
  spa_excluded = ->(path) { %w[/api/ /rails/].any? { |prefix| path.start_with?(prefix) } }

  root "spa#index"
  get "*path", to: "spa#index", format: false, constraints: ->(req) {
    req.format.html? && !spa_excluded.call(req.path)
  }
end
