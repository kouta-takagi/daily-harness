require "rails_helper"

RSpec.describe "画面の土台", type: :request do
  let(:user) { create(:user) }

  before { sign_in user }

  describe "GET /" do
    it "React を描く場所を持つ HTML を返す" do
      get "/"

      expect(response).to have_http_status(:ok)
      expect(response.body).to include('<div id="root"></div>')
    end
  end

  describe "GET /<画面の URL>" do
    it "React の画面の URL を開き直しても、画面の土台を返す" do
      get "/wants/1"

      expect(response).to have_http_status(:ok)
      expect(response.body).to include('<div id="root"></div>')
    end
  end

  describe "GET /apiary" do
    it "/api で始まるだけの画面の URL は、画面の土台を返す" do
      get "/apiary"

      expect(response).to have_http_status(:ok)
      expect(response.body).to include('<div id="root"></div>')
    end
  end

  describe "GET /<拡張子の付いた道>" do
    it "script の要求には、画面の土台を返さず、404 にする" do
      # ブラウザが script を取りに行くときと同じく、どの形でも受ける要求にする
      get "/vite/assets/missing.js", headers: { "Accept" => "*/*" }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /api/<道>" do
    it "画面の土台を返さず、404 にする" do
      get "/api/unknown"

      expect(response).to have_http_status(:not_found)
    end
  end

  context "未ログインのとき" do
    before { sign_out user }

    it "JSON で求めると、401 を返す" do
      get "/", as: :json

      expect(response).to have_http_status(:unauthorized)
    end

    it "画面を開くと、ログインの画面へ移す" do
      get "/wants/1"

      expect(response).to redirect_to("/login")
    end

    it "ログインすると、開こうとした画面へ移す" do
      get "/wants/1"
      post "/api/session", params: { user: { email: user.email, password: user.password } }, as: :json

      expect(response.parsed_body).to eq("redirect_url" => "/wants/1")
    end
  end

  describe "GET /login" do
    context "未ログインのとき" do
      before { sign_out user }

      it "画面の土台を返す" do
        get "/login"

        expect(response).to have_http_status(:ok)
        expect(response.body).to include('<div id="root"></div>')
      end
    end

    context "ログインしているとき" do
      it "ホームへ移す" do
        get "/login"

        expect(response).to redirect_to("/")
      end
    end
  end

  describe "新規登録とパスワードの再設定" do
    before { sign_out user }

    it "新規登録の道が無い" do
      post "/users", params: { user: { email: "new@example.com", password: "correct-horse-battery" } }, as: :json

      expect(response).to have_http_status(:not_found)
      expect(User.exists?(email: "new@example.com")).to be(false)
    end

    it "パスワードの再設定の道が無い" do
      post "/users/password", params: { user: { email: user.email } }, as: :json

      expect(response).to have_http_status(:not_found)
    end
  end
end
