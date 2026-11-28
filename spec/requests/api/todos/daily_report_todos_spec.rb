require "rails_helper"

RSpec.describe "やりたいことの日報での記録の API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:todo) { create(:todo, user:, todo_group: user.todo_groups.first) }
  let(:others_todo) { create(:todo, user: other, todo_group: other.todo_groups.first) }

  def record(target, date, **attributes)
    create(:daily_report_todo, daily_report: target.user.daily_reports.find_or_create_by!(date:), todo: target, **attributes)
  end

  describe "GET /api/todos/:todo_id/daily_report_todos" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/todos/#{todo.id}/daily_report_todos", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "選んだ日ごとの結果とメモを、日付の新しい順に返す" do
        first = record(todo, Date.new(2026, 11, 16), result: :not_done)
        last = record(todo, Date.new(2026, 11, 28), result: :partial, memo: "床だけやった")
        middle = record(todo, Date.new(2026, 11, 22), kind: :highlight, position: 0)
        record(create(:todo, user:, todo_group: todo.todo_group), Date.new(2026, 11, 22))

        get "/api/todos/#{todo.id}/daily_report_todos", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq([
          { "id" => last.id, "date" => "2026-11-28", "result" => "partial", "memo" => "床だけやった" },
          { "id" => middle.id, "date" => "2026-11-22", "result" => nil, "memo" => "" },
          { "id" => first.id, "date" => "2026-11-16", "result" => "not_done", "memo" => "" }
        ])
      end

      it "しまったやりたいことの記録も返す" do
        record(todo, Date.new(2026, 11, 28), result: :done)
        todo.archive

        get "/api/todos/#{todo.id}/daily_report_todos", as: :json

        expect(response.parsed_body.size).to eq(1)
      end

      it "他の人のやりたいことを指すと 404 を返す" do
        record(others_todo, Date.new(2026, 11, 28), memo: "人の")

        get "/api/todos/#{others_todo.id}/daily_report_todos", as: :json

        expect(response).to have_http_status(:not_found)
      end

      it "無いやりたいことを指すと 404 を返す" do
        get "/api/todos/#{Todo.maximum(:id).to_i + 1}/daily_report_todos", as: :json

        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
