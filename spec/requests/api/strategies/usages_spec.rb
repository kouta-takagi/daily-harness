require "rails_helper"

RSpec.describe "戦略を日報で使った記録の API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:strategy) { create(:strategy, user:) }

  def use(strategy, on:, rating:, impression: "")
    report = strategy.user.daily_reports.find_or_create_by!(date: on)
    create(:daily_report_strategy, daily_report: report, strategy:, rating:, impression:)
  end

  describe "GET /api/strategies/:strategy_id/usage" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/strategies/#{strategy.id}/usage", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "要約と、評価がある日の記録を新しい順に返す" do
        older = use(strategy, on: "2026-11-26", rating: 4, impression: "コメダは電源あり")
        use(strategy, on: "2026-11-27", rating: nil, impression: "評価を付け忘れた")
        newer = use(strategy, on: "2026-11-28", rating: 3)

        get "/api/strategies/#{strategy.id}/usage", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq(
          "use_count" => 2,
          "average_rating" => 3.5,
          "last_used_on" => "2026-11-28",
          "records" => [
            { "id" => newer.id, "date" => "2026-11-28", "rating" => 3, "impression" => "" },
            { "id" => older.id, "date" => "2026-11-26", "rating" => 4, "impression" => "コメダは電源あり" }
          ]
        )
      end

      it "使ったことが無ければ、回数0と空の記録を返す" do
        get "/api/strategies/#{strategy.id}/usage", as: :json

        expect(response.parsed_body).to eq("use_count" => 0, "average_rating" => nil, "last_used_on" => nil, "records" => [])
      end

      it "しまった戦略の記録も返す" do
        use(strategy, on: "2026-11-28", rating: 5)
        strategy.archive

        get "/api/strategies/#{strategy.id}/usage", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["use_count"]).to eq(1)
      end

      it "持ち主でない人の日報の記録は返さない" do
        use(strategy, on: "2026-11-28", rating: 5)
        others_report = create(:daily_report, user: other, date: "2026-11-29")
        # 持ち主の検証をすり抜けて入った行があっても、記録に出さない
        build(:daily_report_strategy, daily_report: others_report, strategy:, rating: 1, impression: "人の").save!(validate: false)

        get "/api/strategies/#{strategy.id}/usage", as: :json

        expect(response.parsed_body).to include("use_count" => 1, "average_rating" => 5.0)
        expect(response.parsed_body["records"].pluck("date")).to eq([ "2026-11-28" ])
      end

      it "他の人の戦略なら 404 を返す" do
        get "/api/strategies/#{create(:strategy, user: other).id}/usage", as: :json
        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
