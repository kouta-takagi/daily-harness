require "rails_helper"

RSpec.describe "明日の計画を書く API", type: :request do
  let(:user) { create(:user) }
  let(:report) { create(:daily_report, user:, date: "2026-11-28") }
  let(:rated) { create(:strategy, user:) }
  let(:unrated) { create(:strategy, user:) }
  let(:archived) { create(:strategy, user:) }

  def carry_over(date = "2026-11-28") = post("/api/daily_reports/#{date}/next_day", as: :json)

  context "未ログインのとき" do
    it "401 を返し、日報を作らない" do
      report.daily_report_strategies.create!(strategy: rated)
      expect { carry_over }.not_to change(DailyReport, :count)
      expect(response).to have_http_status(:unauthorized)
    end
  end

  context "ログインしているとき" do
    before { sign_in user }

    it "評価が空の物も含めて戦略を写し、しまった戦略と、評価と感想は写さず、次の日の日報を返す" do
      report.daily_report_strategies.create!(strategy: rated, rating: 4, impression: "よかった")
      report.daily_report_strategies.create!(strategy: unrated)
      report.daily_report_strategies.create!(strategy: archived)
      archived.archive

      carry_over

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include("date" => "2026-11-29")
      expect(response.parsed_body["strategies"].map { [ it["strategy"]["id"], it["rating"], it["impression"] ] })
        .to eq([ [ rated.id, nil, "" ], [ unrated.id, nil, "" ] ])
    end

    it "次の日にすでにある戦略は写さない" do
      report.daily_report_strategies.create!(strategy: rated)
      report.daily_report_strategies.create!(strategy: unrated)
      next_report = create(:daily_report, user:, date: "2026-11-29")
      next_report.daily_report_strategies.create!(strategy: rated, rating: 2)

      carry_over

      expect(response.parsed_body["strategies"].map { [ it["strategy"]["id"], it["rating"] ] }).to eq([ [ rated.id, 2 ], [ unrated.id, nil ] ])
    end

    it "写す物が無ければ、日報を作らずに、次の日の空の日報を返す" do
      report
      expect { carry_over }.not_to change(DailyReport, :count)

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to include("id" => nil, "date" => "2026-11-29", "strategies" => [])
    end

    it "表示中の日に日報が無くても、次の日を返す" do
      expect { carry_over("2026-12-31") }.not_to change(DailyReport, :count)
      expect(response.parsed_body).to include("id" => nil, "date" => "2027-01-01")
    end

    it "他の人の同じ日付の日報の戦略は写さない" do
      others = create(:daily_report, date: "2026-11-28")
      others.daily_report_strategies.create!(strategy: create(:strategy, user: others.user))
      report.daily_report_strategies.create!(strategy: rated)

      carry_over

      expect(response.parsed_body["strategies"].map { it["strategy"]["id"] }).to eq([ rated.id ])
      expect(others.user.daily_reports.where(date: "2026-11-29")).not_to exist
    end
  end
end
