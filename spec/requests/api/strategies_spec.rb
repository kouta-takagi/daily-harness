require "rails_helper"

RSpec.describe "戦略の API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:strategy) { create(:strategy, user:, name: "カフェで作業する", kind: :laser) }
  let(:others_strategy) { create(:strategy, user: other, name: "人の") }

  describe "GET /api/strategies" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/strategies", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分の、しまっていないものだけを、作った順に返す" do
        first = create(:strategy, user:, kind: :charge)
        second = create(:strategy, user:, kind: :laser)
        create(:strategy, :archived, user:)
        others_strategy

        get "/api/strategies", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body.pluck("id")).to eq([ first.id, second.id ])
        expect(response.parsed_body.first.keys).to contain_exactly(
          "id", "name", "kind", "archived_at", "use_count", "average_rating", "last_used_on"
        )
        expect(response.parsed_body.first["kind"]).to eq("charge")
      end

      it "戦略ごとに、使った回数、平均の評価、最後に使った日を返す。評価が空の日は数えない" do
        strategy
        unused = create(:strategy, user:)
        { "2026-11-26" => 4, "2026-11-27" => nil, "2026-11-28" => 3 }.each do |date, rating|
          create(:daily_report_strategy, daily_report: create(:daily_report, user:, date:), strategy:, rating:)
        end

        get "/api/strategies", as: :json

        expect(response.parsed_body.find { it["id"] == strategy.id })
          .to include("use_count" => 2, "average_rating" => 3.5, "last_used_on" => "2026-11-28")
        expect(response.parsed_body.find { it["id"] == unused.id })
          .to include("use_count" => 0, "average_rating" => nil, "last_used_on" => nil)
      end

      it "他の人の日報の記録は数えない" do
        create(:daily_report_strategy, daily_report: create(:daily_report, user:, date: "2026-11-28"), strategy:, rating: 5)
        others_report = create(:daily_report, user: other, date: "2026-11-29")
        # 持ち主の検証をすり抜けて入った行があっても、数に入れない
        build(:daily_report_strategy, daily_report: others_report, strategy:, rating: 1).save!(validate: false)
        create(:daily_report_strategy, daily_report: others_report, strategy: others_strategy, rating: 2)

        get "/api/strategies", as: :json

        expect(response.parsed_body.sole).to include("id" => strategy.id, "use_count" => 1, "average_rating" => 5.0)
      end
    end
  end

  describe "GET /api/strategies/:id" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/strategies/#{strategy.id}", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分のものを、戦略メモも付けて返す" do
        strategy.update!(memo: "コメダ: 電源あり")
        get "/api/strategies/#{strategy.id}", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq(
          "id" => strategy.id, "name" => "カフェで作業する", "kind" => "laser", "memo" => "コメダ: 電源あり", "archived_at" => nil
        )
      end

      it "しまったものも返す" do
        strategy.archive
        get "/api/strategies/#{strategy.id}", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["archived_at"]).to be_present
      end

      it "他の人のものなら 404 を返す" do
        get "/api/strategies/#{others_strategy.id}", as: :json
        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe "POST /api/strategies" do
    let(:params) { { strategy: { name: "筋トレをする", kind: "charge" } } }

    context "未ログインのとき" do
      it "401 を返し、登録しない" do
        expect { post "/api/strategies", params:, as: :json }.not_to change(Strategy, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分のものとして登録し、201 で返す" do
        post "/api/strategies", params:, as: :json

        expect(response).to have_http_status(:created)
        expect(response.parsed_body).to include("name" => "筋トレをする", "kind" => "charge", "memo" => "")
        expect(Strategy.find(response.parsed_body["id"]).user).to eq(user)
      end

      it "名前が空なら、422 で文言を返し、登録しない" do
        expect { post "/api/strategies", params: { strategy: { name: "", kind: "laser" } }, as: :json }
          .not_to change(Strategy, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "名前を入力してください" ])
      end

      it "種類を送らなければ、422 で文言を返す" do
        post "/api/strategies", params: { strategy: { name: "筋トレをする" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "種類を選んでください" ])
      end

      it "表に無い種類なら、422 で文言を返し、登録しない" do
        expect { post "/api/strategies", params: { strategy: { name: "筋トレをする", kind: "other" } }, as: :json }
          .not_to change(Strategy, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "種類は一覧から選んでください" ])
      end

      it "しまった時刻を送っても、しまっていないものとして登録する" do
        post "/api/strategies", params: { strategy: params[:strategy].merge(archived_at: Time.current) }, as: :json

        expect(Strategy.find(response.parsed_body["id"])).not_to be_archived
      end
    end
  end

  describe "PATCH /api/strategies/:id" do
    context "未ログインのとき" do
      it "401 を返す" do
        patch "/api/strategies/#{strategy.id}", params: { strategy: { name: "図書館で作業する" } }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "送った項目だけを変える" do
        strategy.update!(memo: "コメダ: 電源あり")
        patch "/api/strategies/#{strategy.id}", params: { strategy: { kind: "charge" } }, as: :json

        expect(response).to have_http_status(:ok)
        expect(strategy.reload).to have_attributes(name: "カフェで作業する", kind: "charge", memo: "コメダ: 電源あり")
      end

      it "戦略メモを変える" do
        patch "/api/strategies/#{strategy.id}", params: { strategy: { memo: "スタバ: 混む" } }, as: :json

        expect(strategy.reload.memo).to eq("スタバ: 混む")
      end

      it "戦略メモが10,000文字を超えたら、422 で文言を返し、変えない" do
        patch "/api/strategies/#{strategy.id}", params: { strategy: { memo: "あ" * 10_001 } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "戦略メモは10000文字以内で入力してください" ])
        expect(strategy.reload.memo).to eq("")
      end

      it "名前を空にしたら、422 で文言を返し、変えない" do
        patch "/api/strategies/#{strategy.id}", params: { strategy: { name: "" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "名前を入力してください" ])
        expect(strategy.reload.name).to eq("カフェで作業する")
      end

      it "種類を空にしたら、422 で文言を返し、変えない" do
        patch "/api/strategies/#{strategy.id}", params: { strategy: { kind: "" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "種類を選んでください" ])
        expect(strategy.reload.kind).to eq("laser")
      end

      it "user_id としまった時刻を送っても、変えない" do
        patch "/api/strategies/#{strategy.id}", params: { strategy: { user_id: other.id, archived_at: Time.current } }, as: :json

        expect(strategy.reload).to have_attributes(user:, archived_at: nil)
      end

      it "しまったものなら、422 で文言を返し、変えない" do
        strategy.archive
        patch "/api/strategies/#{strategy.id}", params: { strategy: { name: "図書館で作業する" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "しまった戦略は直せません" ])
        expect(strategy.reload.name).to eq("カフェで作業する")
      end

      it "他の人のものなら 404 を返し、変えない" do
        patch "/api/strategies/#{others_strategy.id}", params: { strategy: { name: "図書館で作業する" } }, as: :json

        expect(response).to have_http_status(:not_found)
        expect(others_strategy.reload.name).to eq("人の")
      end
    end
  end

  describe "POST /api/strategies/:strategy_id/archive" do
    context "未ログインのとき" do
      it "401 を返す" do
        post "/api/strategies/#{strategy.id}/archive", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "しまい、しまったものを返す" do
        post "/api/strategies/#{strategy.id}/archive", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["archived_at"]).to be_present
        expect(strategy.reload).to be_archived
      end

      it "他の人のものなら 404 を返し、しまわない" do
        post "/api/strategies/#{others_strategy.id}/archive", as: :json

        expect(response).to have_http_status(:not_found)
        expect(others_strategy.reload).not_to be_archived
      end
    end
  end
end
