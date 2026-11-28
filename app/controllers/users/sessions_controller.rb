# ログインの画面の土台と、ログインとログアウトの API
class Users::SessionsController < Devise::SessionsController
  include Devise::Controllers::Rememberable

  skip_before_action :authenticate_user!

  rate_limit to: 10, within: 3.minutes, only: :create, with: -> {
    @errors = [ t("devise.sessions.too_many_attempts") ]
    render :failure, status: :too_many_requests
  }

  def new
    render "spa/index"
  end

  def create
    # 覚えた Cookie では入らず、打ったメールアドレスとパスワードで確かめる(ログイン済みなら、その人のまま)
    user = warden.authenticate(:database_authenticatable, auth_options)

    if user
      sign_in(resource_name, user)
      # スマホのホーム画面から開くと、閉じるたびにセッションが切れるので、画面から頼まれなくても覚える
      remember_me(user)
      @redirect_url = after_sign_in_path_for(user)
      render :redirect
    else
      @errors = [ t("devise.failure.invalid") ]
      render :failure, status: :unprocessable_content
    end
  end

  def destroy
    sign_out
    @redirect_url = new_user_session_path
    render :redirect
  end
end
