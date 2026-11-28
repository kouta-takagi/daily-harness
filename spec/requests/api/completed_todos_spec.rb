require "rails_helper"

RSpec.describe "完了したやりたいことの API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:todo_group) { user.todo_groups.first }

  # 完了したやりたいことは項目に入れられないので、項目を全部入れてから結果をつける
  def record_all(owner, records)
    records
      .map { |target, date, result| [ create(:daily_report_todo, daily_report: owner.daily_reports.find_or_create_by!(date:), todo: target), result ] }
      .each { |item, result| item.update!(result:) }
  end

  describe "GET /api/completed_todos" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/completed_todos", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      let(:early) { create(:todo, user:, todo_group:, name: "自転車のパンクを直す") }
      let(:late) { create(:todo, user:, todo_group:, name: "確定申告の書類をそろえる") }

      it "完了したものを、最後に「やった」になった日と一緒に、その日の新しい順に返す" do
        record_all(user, [
          [ early, Date.new(2026, 11, 20), :done ],
          [ late, Date.new(2026, 11, 18), :done ],
          [ late, Date.new(2026, 11, 25), :done ]
        ])

        get "/api/completed_todos", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body.map { it.slice("id", "done_on") }).to eq([
          { "id" => late.id, "done_on" => "2026-11-25" },
          { "id" => early.id, "done_on" => "2026-11-20" }
        ])
        expect(response.parsed_body.first.keys).to contain_exactly("id", "name", "routine", "todo_group_id", "archived_at", "done_on")
      end

      it "同じ日に「やった」になったものは、後に登録したものを先に返す" do
        record_all(user, [ [ early, Date.new(2026, 11, 20), :done ], [ late, Date.new(2026, 11, 20), :done ] ])

        get "/api/completed_todos", as: :json

        expect(response.parsed_body.pluck("id")).to eq([ late.id, early.id ])
      end

      it "完了していないもの、ルーチン、しまったものは返さない" do
        partial = create(:todo, user:, todo_group:)
        routine = create(:todo, user:, todo_group:, routine: true)
        archived = create(:todo, user:, todo_group:)
        record_all(user, [
          [ partial, Date.new(2026, 11, 20), :partial ],
          [ routine, Date.new(2026, 11, 20), :done ],
          [ archived, Date.new(2026, 11, 20), :done ]
        ])
        archived.archive

        get "/api/completed_todos", as: :json

        expect(response.parsed_body).to eq([])
      end

      it "他の人の完了したものは返さない" do
        others_todo = create(:todo, user: other, todo_group: other.todo_groups.first)
        record_all(other, [ [ others_todo, Date.new(2026, 11, 20), :done ] ])

        get "/api/completed_todos", as: :json

        expect(response.parsed_body).to eq([])
      end
    end
  end
end
