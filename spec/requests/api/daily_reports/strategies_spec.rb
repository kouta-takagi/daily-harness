require "rails_helper"

RSpec.describe "日報で使う戦略の API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:date) { "2026-11-28" }
  let(:report) { create(:daily_report, user:, date:) }
  let(:strategy) { create(:strategy, user:, name: "カフェで作業する") }
  let(:others_item) { create(:daily_report_strategy, daily_report: create(:daily_report, user: other, date:), impression: "人の") }
  let(:path) { "/api/daily_reports/#{date}/strategies" }

  def add(strategy_id) = post(path, params: { daily_report_strategy: { strategy_id: } }, as: :json)

  describe "POST /api/daily_reports/:date/strategies" do
    context "未ログインのとき" do
      it "401 を返し、何も作らない" do
        expect { add(strategy.id) }.not_to change(DailyReportStrategy, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "日報が無ければ作り、戦略を足した日報全体を返す" do
        expect { add(strategy.id) }.to change(user.daily_reports, :count).by(1)

        expect(response).to have_http_status(:created)
        expect(response.parsed_body["strategies"].sole).to include("rating" => nil, "impression" => "")
        expect(response.parsed_body["strategies"].sole["strategy"]).to include("id" => strategy.id, "name" => "カフェで作業する")
      end

      it "他の人の戦略なら、422 で文言を返し、日報も作らない" do
        expect { add(create(:strategy, user: other).id) }.not_to change(DailyReport, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "戦略を選び直してください" ])
      end

      it "しまった戦略なら、422 を返す" do
        strategy.archive
        add(strategy.id)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "しまった戦略は入れられません" ])
      end

      it "すでに入っている戦略なら、422 を返す" do
        create(:daily_report_strategy, daily_report: report, strategy:)
        add(strategy.id)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "戦略はこの日報にすでに入っています" ])
      end
    end
  end

  describe "PATCH /api/daily_reports/:date/strategies/:id" do
    let(:item) { create(:daily_report_strategy, daily_report: report, strategy:) }

    def change_item(target, attributes) = patch("#{path}/#{target.id}", params: { daily_report_strategy: attributes }, as: :json)

    context "未ログインのとき" do
      it "401 を返す" do
        change_item(item, { rating: 4 })
        expect(response).to have_http_status(:unauthorized)
        expect(item.reload.rating).to be_nil
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "送った項目だけを変え、日報全体を返す" do
        item.update!(impression: "よかった")
        change_item(item, { rating: 4 })

        expect(response).to have_http_status(:ok)
        expect(item.reload).to have_attributes(rating: 4, impression: "よかった")
        expect(response.parsed_body["strategies"].sole).to include("rating" => 4)
      end

      it "評価を空に戻せる" do
        item.update!(rating: 3)
        change_item(item, { rating: nil })
        expect(item.reload.rating).to be_nil
      end

      it "評価が6なら、422 で文言を返す" do
        change_item(item, { rating: 6 })

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "評価は一覧から選んでください" ])
      end

      it "しまった戦略の行も、評価を直せる" do
        item
        strategy.archive
        change_item(item, { rating: 5 })

        expect(response).to have_http_status(:ok)
        expect(item.reload.rating).to eq(5)
      end

      it "外した行なら、404 を返す" do
        item.destroy!
        change_item(item, { rating: 1 })
        expect(response).to have_http_status(:not_found)
      end

      it "他の人の行の id なら、404 を返し、変えない" do
        report
        change_item(others_item, { rating: 1, impression: "書き換え" })

        expect(response).to have_http_status(:not_found)
        expect(others_item.reload).to have_attributes(rating: nil, impression: "人の")
      end
    end
  end

  describe "DELETE /api/daily_reports/:date/strategies/:id" do
    let!(:item) { create(:daily_report_strategy, daily_report: report, strategy:) }

    context "未ログインのとき" do
      it "401 を返し、外さない" do
        expect { delete "#{path}/#{item.id}", as: :json }.not_to change(DailyReportStrategy, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "行を外し、日報全体を返す" do
        delete "#{path}/#{item.id}", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["strategies"]).to eq([])
      end

      it "日報が無い日なら、404 を返し、外さない" do
        expect { delete "/api/daily_reports/2026-11-29/strategies/#{item.id}", as: :json }.not_to change(DailyReportStrategy, :count)
        expect(response).to have_http_status(:not_found)
      end

      it "他の人の行の id なら、404 を返し、外さない" do
        others_item
        expect { delete "#{path}/#{others_item.id}", as: :json }.not_to change(DailyReportStrategy, :count)
        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
