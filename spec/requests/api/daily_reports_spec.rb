require "rails_helper"

RSpec.describe "日報の API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:date) { "2026-11-28" }
  let(:report) { create(:daily_report, user:, date:) }

  describe "GET /api/daily_reports" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/daily_reports", params: { from: "2026-11-22", to: "2026-11-28" }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "期間の中で、自分の日報がある日付を、日付の順に返す" do
        create(:daily_report, user:, date: "2026-11-28")
        create(:daily_report, user:, date: "2026-11-22")
        create(:daily_report, user:, date: "2026-11-21")
        create(:daily_report, user:, date: "2026-11-29")
        create(:daily_report, user: other, date: "2026-11-25")

        get "/api/daily_reports", params: { from: "2026-11-22", to: "2026-11-28" }

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq([ { "date" => "2026-11-22" }, { "date" => "2026-11-28" } ])
      end

      it "期間の形がおかしいか、暦に無い日付か、無ければ 400 を返す" do
        [ { from: "2026-11", to: "2026-11-28" }, { from: "2026-02-30", to: "2026-03-01" }, { to: "2026-11-28" } ].each do |params|
          sign_in user
          get("/api/daily_reports", params:)
          expect(response).to have_http_status(:bad_request)
        end
      end
    end
  end

  describe "GET /api/daily_reports/:date" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/daily_reports/#{date}", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "日報が無い日は、日報を作らずに空の日報を返す" do
        expect { get "/api/daily_reports/#{date}", as: :json }.not_to change(DailyReport, :count)

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq(
          "id" => nil, "date" => date, "diary" => "", "gratitude" => "", "todos" => [], "strategies" => [], "previous" => nil
        )
      end

      it "項目と戦略を、指す先の名前と一緒に返す" do
        todo = create(:todo, user:, name: "部屋を掃除する", routine: true)
        strategy = create(:strategy, user:, name: "カフェで作業する", kind: :charge)
        item = create(:daily_report_todo, daily_report: report, todo:, result: :partial, memo: "床だけ", position: 1)
        used = create(:daily_report_strategy, daily_report: report, strategy:, rating: 4, impression: "よかった")
        report.update!(diary: "日記", gratitude: "感謝")

        get "/api/daily_reports/#{date}", as: :json

        expect(response.parsed_body).to include(
          "id" => report.id, "diary" => "日記", "gratitude" => "感謝",
          "todos" => [ {
            "id" => item.id, "kind" => "other", "position" => 1, "result" => "partial", "memo" => "床だけ",
            "todo" => { "id" => todo.id, "name" => "部屋を掃除する", "routine" => true, "todo_group_id" => todo.todo_group_id, "archived_at" => nil }
          } ],
          "strategies" => [ {
            "id" => used.id, "rating" => 4, "impression" => "よかった",
            "strategy" => { "id" => strategy.id, "name" => "カフェで作業する", "kind" => "charge", "archived_at" => nil, "use_count" => 1 }
          } ]
        )
      end

      it "戦略ごとに、評価がある日の数を、過去の感想の件数として返す" do
        strategy = create(:strategy, user:)
        create(:daily_report_strategy, daily_report: create(:daily_report, user:, date: "2026-11-20"), strategy:, rating: 3)
        create(:daily_report_strategy, daily_report: create(:daily_report, user:, date: "2026-11-21"), strategy:, rating: nil)
        create(:daily_report_strategy, daily_report: report, strategy:, rating: nil)
        first_time = create(:daily_report_strategy, daily_report: report).strategy

        get "/api/daily_reports/#{date}", as: :json

        use_counts = response.parsed_body["strategies"].to_h { [ it["strategy"]["id"], it["strategy"]["use_count"] ] }
        expect(use_counts).to eq(strategy.id => 1, first_time.id => 0)
      end

      it "項目は、ハイライト、その他の並びの順に返す" do
        second = create(:daily_report_todo, daily_report: report, position: 2)
        first = create(:daily_report_todo, daily_report: report, position: 1)
        highlight = create(:daily_report_todo, :highlight, daily_report: report)

        get "/api/daily_reports/#{date}", as: :json

        expect(response.parsed_body["todos"].pluck("id")).to eq([ highlight.id, first.id, second.id ])
      end

      it "前回(項目を持つ、いちばん新しい前の日報)の、やらなかったものと一部のものを返す" do
        older = create(:daily_report, user:, date: "2026-11-26")
        not_done = create(:daily_report_todo, daily_report: older, result: :not_done).todo
        create(:daily_report_todo, daily_report: older, result: :done)
        strategy_only = create(:daily_report, user:, date: "2026-11-27")
        create(:daily_report_strategy, daily_report: strategy_only)

        get "/api/daily_reports/#{date}", as: :json

        expect(response.parsed_body["previous"]).to eq(
          "date" => "2026-11-26",
          "todos" => [ { "id" => not_done.id, "name" => not_done.name, "routine" => false, "todo_group_id" => not_done.todo_group_id, "archived_at" => nil } ]
        )
      end

      it "形のおかしい日付と、無い日付は 404 を返す" do
        %w[2026-13-40 2026-11-1 today].each do |value|
          sign_in user
          get "/api/daily_reports/#{value}", as: :json
          expect(response).to have_http_status(:not_found)
        end
      end

      it "他の人の日報は読めず、空の日報を返す" do
        others = create(:daily_report, user: other, date:, diary: "人の日記")

        get "/api/daily_reports/#{date}", as: :json

        expect(response.parsed_body).to include("id" => nil, "diary" => "")
        expect(others.reload.diary).to eq("人の日記")
      end
    end
  end

  describe "PATCH /api/daily_reports/:date" do
    context "未ログインのとき" do
      it "401 を返し、日報を作らない" do
        expect { patch "/api/daily_reports/#{date}", params: { daily_report: { diary: "日記" } }, as: :json }
          .not_to change(DailyReport, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "日報が無ければ作り、日報全体を返す" do
        expect { patch "/api/daily_reports/#{date}", params: { daily_report: { diary: " 午前は\n集中できた" } }, as: :json }
          .to change(user.daily_reports, :count).by(1)

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to include("date" => date, "diary" => " 午前は\n集中できた", "gratitude" => "")
        expect(response.parsed_body["id"]).to be_present
      end

      it "送った項目だけを変える" do
        report.update!(diary: "日記", gratitude: "感謝")
        patch "/api/daily_reports/#{date}", params: { daily_report: { gratitude: "店員さん" } }, as: :json

        expect(report.reload).to have_attributes(diary: "日記", gratitude: "店員さん")
      end

      it "感謝が1,000文字を超えたら、422 で文言を返し、日報を作らない" do
        expect { patch "/api/daily_reports/#{date}", params: { daily_report: { gratitude: "あ" * 1_001 } }, as: :json }
          .not_to change(DailyReport, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "感謝は1000文字以内で入力してください" ])
      end

      it "形のおかしい日付なら、404 を返し、日報を作らない" do
        expect { patch "/api/daily_reports/2026-13-40", params: { daily_report: { diary: "日記" } }, as: :json }
          .not_to change(DailyReport, :count)
        expect(response).to have_http_status(:not_found)
      end

      it "日記と感謝はリクエストのログに出さない" do
        filter = ActiveSupport::ParameterFilter.new(Rails.application.config.filter_parameters)
        filtered = filter.filter("daily_report" => { "diary" => "日記", "gratitude" => "感謝" },
          "daily_report_todo" => { "memo" => "メモ" }, "daily_report_strategy" => { "impression" => "感想" })

        expect(filtered.to_s).not_to include("日記", "感謝", "メモ", "感想")
      end

      it "他の人の同じ日付の日報は変えない" do
        others = create(:daily_report, user: other, date:, diary: "人の日記")
        patch "/api/daily_reports/#{date}", params: { daily_report: { diary: "自分の日記" } }, as: :json

        expect(others.reload.diary).to eq("人の日記")
        expect(user.daily_reports.sole.diary).to eq("自分の日記")
      end
    end
  end
end
