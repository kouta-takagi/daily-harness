require "rails_helper"

RSpec.describe "やりたいことの API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:todo_group) { user.todo_groups.first }
  let(:todo) { create(:todo, user:, todo_group:, name: "部屋を掃除する") }
  let(:others_todo) { create(:todo, user: other, todo_group: other.todo_groups.first, name: "人の") }

  describe "GET /api/todos" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/todos", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分の、しまっていないものだけを、作った順に返す" do
        first = create(:todo, user:, todo_group:, name: "1つ目")
        second = create(:todo, user:, todo_group: user.todo_groups.second, name: "2つ目")
        create(:todo, :archived, user:, todo_group:)
        others_todo

        get "/api/todos", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body.pluck("id")).to eq([ first.id, second.id ])
        expect(response.parsed_body.first.keys).to contain_exactly("id", "name", "routine", "todo_group_id", "archived_at")
      end

      context "日報の項目に結果があるとき" do
        let(:report) { create(:daily_report, user:) }
        let(:routine) { create(:todo, user:, todo_group:, routine: true) }
        let!(:done_item) { create(:daily_report_todo, daily_report: report, todo:, result: :done) }

        before { create(:daily_report_todo, daily_report: report, todo: routine, result: :done) }

        it "完了したもの(ルーチンでなく、どこかで「やった」)は返さず、ルーチンは「やった」でも返す" do
          get "/api/todos", as: :json
          expect(response.parsed_body.pluck("id")).to eq([ routine.id ])
        end

        it "「やった」を直すと、また返す" do
          done_item.update!(result: :partial)
          get "/api/todos", as: :json
          expect(response.parsed_body.pluck("id")).to eq([ todo.id, routine.id ])
        end
      end
    end
  end

  describe "GET /api/todos/:id" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/todos/#{todo.id}", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分のものを返す" do
        get "/api/todos/#{todo.id}", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to include("id" => todo.id, "name" => "部屋を掃除する", "archived_at" => nil)
      end

      it "しまったものも返す" do
        todo.archive
        get "/api/todos/#{todo.id}", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["archived_at"]).to be_present
      end

      it "他の人のものなら 404 を返す" do
        get "/api/todos/#{others_todo.id}", as: :json
        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe "POST /api/todos" do
    let(:params) { { todo: { name: "筋トレ", todo_group_id: todo_group.id, routine: true } } }

    context "未ログインのとき" do
      it "401 を返し、登録しない" do
        expect { post "/api/todos", params:, as: :json }.not_to change(Todo, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分のものとして登録し、201 で返す" do
        post "/api/todos", params:, as: :json

        expect(response).to have_http_status(:created)
        expect(response.parsed_body).to include("name" => "筋トレ", "routine" => true, "todo_group_id" => todo_group.id)
        expect(Todo.find(response.parsed_body["id"]).user).to eq(user)
      end

      it "名前が空なら、422 で文言を返す" do
        post "/api/todos", params: { todo: { name: "", todo_group_id: todo_group.id } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "名前を入力してください" ])
      end

      it "グループを送らなければ、422 で文言を返す" do
        post "/api/todos", params: { todo: { name: "筋トレ" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "グループを選んでください" ])
      end

      it "他の人のグループを指せば、422 を返し、登録しない" do
        expect { post "/api/todos", params: { todo: { name: "筋トレ", todo_group_id: other.todo_groups.first.id } }, as: :json }
          .not_to change(Todo, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "グループを選び直してください" ])
      end

      it "しまった時刻を送っても、しまっていないものとして登録する" do
        post "/api/todos", params: { todo: params[:todo].merge(archived_at: Time.current) }, as: :json

        expect(Todo.find(response.parsed_body["id"])).not_to be_archived
      end
    end
  end

  describe "PATCH /api/todos/:id" do
    context "未ログインのとき" do
      it "401 を返す" do
        patch "/api/todos/#{todo.id}", params: { todo: { name: "床を拭く" } }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "送った項目だけを変える" do
        todo.update!(routine: true)
        patch "/api/todos/#{todo.id}", params: { todo: { name: "床を拭く" } }, as: :json

        expect(response).to have_http_status(:ok)
        expect(todo.reload).to have_attributes(name: "床を拭く", routine: true)
      end

      it "グループを変える" do
        patch "/api/todos/#{todo.id}", params: { todo: { todo_group_id: user.todo_groups.second.id } }, as: :json

        expect(todo.reload.todo_group).to eq(user.todo_groups.second)
      end

      it "他の人のグループを指せば、422 を返し、グループを変えない" do
        patch "/api/todos/#{todo.id}", params: { todo: { todo_group_id: other.todo_groups.first.id } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(todo.reload.todo_group).to eq(todo_group)
      end

      it "無いグループを指せば、422 で文言を返す" do
        patch "/api/todos/#{todo.id}", params: { todo: { todo_group_id: 0 } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "グループを選んでください" ])
      end

      it "user_id としまった時刻を送っても、変えない" do
        patch "/api/todos/#{todo.id}", params: { todo: { user_id: other.id, archived_at: Time.current } }, as: :json

        expect(todo.reload).to have_attributes(user:, archived_at: nil)
      end

      it "しまったものなら、422 で文言を返し、変えない" do
        todo.archive
        patch "/api/todos/#{todo.id}", params: { todo: { name: "床を拭く" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "しまったやりたいことは直せません" ])
        expect(todo.reload.name).to eq("部屋を掃除する")
      end

      it "他の人のものなら 404 を返し、変えない" do
        patch "/api/todos/#{others_todo.id}", params: { todo: { name: "床を拭く" } }, as: :json

        expect(response).to have_http_status(:not_found)
        expect(others_todo.reload.name).to eq("人の")
      end
    end
  end

  describe "POST /api/todos/:todo_id/archive" do
    context "未ログインのとき" do
      it "401 を返す" do
        post "/api/todos/#{todo.id}/archive", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "しまい、しまったものを返す" do
        post "/api/todos/#{todo.id}/archive", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["archived_at"]).to be_present
        expect(todo.reload).to be_archived
      end

      it "他の人のものなら 404 を返し、しまわない" do
        post "/api/todos/#{others_todo.id}/archive", as: :json

        expect(response).to have_http_status(:not_found)
        expect(others_todo.reload).not_to be_archived
      end
    end
  end
end
