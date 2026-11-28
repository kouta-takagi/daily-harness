require "rails_helper"

RSpec.describe "ログインの API", type: :request do
  let(:user) { create(:user, email: "me@example.com", password: "correct-horse-battery") }

  def sign_in_with(email:, password:)
    post "/api/session", params: { user: { email:, password: } }, as: :json
  end

  describe "POST /api/session" do
    context "メールアドレスとパスワードが合うとき" do
      it "ホームへの redirect_url を返す" do
        sign_in_with(email: user.email, password: "correct-horse-battery")

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq("redirect_url" => "/")
      end

      it "画面の側から頼まなくても、ログイン状態を覚える Cookie を出す" do
        sign_in_with(email: user.email, password: "correct-horse-battery")

        expect(response.cookies["remember_user_token"]).to be_present
      end

      it "ログインの後は、画面を開ける" do
        sign_in_with(email: user.email, password: "correct-horse-battery")
        get "/"

        expect(response).to have_http_status(:ok)
      end
    end

    context "ブラウザを閉じて開き直したとき" do
      before do
        sign_in_with(email: user.email, password: "correct-horse-battery")
        cookies.delete("_daily_harness_session")
      end

      it "覚えた Cookie で、ログインしたままになる" do
        get "/"

        expect(response).to have_http_status(:ok)
      end

      it "最後に使ってから2週間を過ぎると、ログインの画面へ移す" do
        travel 2.weeks + 1.minute do
          get "/"
        end

        expect(response).to redirect_to("/login")
      end
    end

    context "パスワードが違うとき" do
      it "422 で、どちらが違うかを言わない文言を返す" do
        sign_in_with(email: user.email, password: "wrong-horse-battery")

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "メールアドレスかパスワードが違います" ])
      end
    end

    context "メールアドレスが無いとき" do
      it "パスワードが違うときと同じ文言を返す" do
        sign_in_with(email: "nobody@example.com", password: "correct-horse-battery")

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "メールアドレスかパスワードが違います" ])
      end
    end

    context "別のアカウントの覚えた Cookie が残っているとき" do
      let(:other) { create(:user, email: "other@example.com") }

      before do
        sign_in_with(email: other.email, password: other.password)
        cookies.delete("_daily_harness_session")
      end

      it "打ったメールアドレスのアカウントでログインする" do
        sign_in_with(email: user.email, password: "correct-horse-battery")
        get "/"

        expect(controller.current_user).to eq(user)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "ホームへの redirect_url を返す" do
        sign_in_with(email: user.email, password: "correct-horse-battery")

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq("redirect_url" => "/")
      end
    end

    context "同じ IP から3分に10回を超えたとき" do
      before do
        10.times { sign_in_with(email: user.email, password: "wrong-horse-battery") }
      end

      it "10回目までは、429 で断らない" do
        expect(response).to have_http_status(:unprocessable_content)
      end

      it "11回目は、合うパスワードでも 429 で断る" do
        sign_in_with(email: user.email, password: "correct-horse-battery")

        expect(response).to have_http_status(:too_many_requests)
        expect(response.parsed_body).to eq("errors" => [ "しばらく待ってからログインしてください" ])
      end

      it "3分たてば、またログインできる" do
        travel 3.minutes + 1.second do
          sign_in_with(email: user.email, password: "correct-horse-battery")
        end

        expect(response).to have_http_status(:ok)
      end
    end
  end

  describe "DELETE /api/session" do
    context "ログインしているとき" do
      before { sign_in user }

      it "ログインの画面への redirect_url を返す" do
        delete "/api/session", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq("redirect_url" => "/login")
      end

      it "ログアウトの後は、画面を開けない" do
        delete "/api/session", as: :json
        get "/"

        expect(response).to redirect_to("/login")
      end

      it "全部の端末で覚えたログインを消す" do
        user.remember_me!
        delete "/api/session", as: :json

        expect(user.reload.remember_created_at).to be_nil
      end
    end

    context "ログインの API でログインしていたとき" do
      before do
        sign_in_with(email: user.email, password: "correct-horse-battery")
        @remember_token = cookies["remember_user_token"]
        delete "/api/session", as: :json
      end

      it "ログアウトの前の覚えた Cookie を送り直しても、画面を開けない" do
        cookies.delete("_daily_harness_session")
        cookies["remember_user_token"] = @remember_token
        get "/"

        expect(response).to redirect_to("/login")
      end
    end

    context "未ログインのとき" do
      it "401 を返す" do
        delete "/api/session", as: :json

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
