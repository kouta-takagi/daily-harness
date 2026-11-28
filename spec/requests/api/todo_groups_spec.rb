require "rails_helper"

RSpec.describe "グループの API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }

  describe "GET /api/todo_groups" do
    context "未ログインのとき" do
      it "401 を返す" do
        get "/api/todo_groups", as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before do
        sign_in user
        other
      end

      it "自分のグループだけを、作った順に返す" do
        user.todo_groups.create!(name: "趣味")
        get "/api/todo_groups", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body.pluck("name")).to eq(%w[日常 仕事 趣味])
        expect(response.parsed_body.first.keys).to contain_exactly("id", "name")
      end
    end
  end

  describe "POST /api/todo_groups" do
    context "未ログインのとき" do
      it "401 を返し、作らない" do
        expect { post "/api/todo_groups", params: { todo_group: { name: "趣味" } }, as: :json }
          .not_to change(TodoGroup, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "自分のグループを作り、201 で返す" do
        post "/api/todo_groups", params: { todo_group: { name: "趣味" } }, as: :json

        expect(response).to have_http_status(:created)
        expect(response.parsed_body).to include("name" => "趣味")
        expect(user.todo_groups.pluck(:name)).to include("趣味")
      end

      it "名前が重なれば、422 で文言を返す" do
        post "/api/todo_groups", params: { todo_group: { name: "日常" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "グループの名前はすでに使われています" ])
      end

      it "user_id を送っても、自分のグループとして作る" do
        post "/api/todo_groups", params: { todo_group: { name: "趣味", user_id: other.id } }, as: :json

        expect(TodoGroup.find(response.parsed_body["id"]).user).to eq(user)
      end
    end
  end

  describe "PATCH /api/todo_groups/:id" do
    let(:todo_group) { user.todo_groups.first }

    context "未ログインのとき" do
      it "401 を返す" do
        patch "/api/todo_groups/#{todo_group.id}", params: { todo_group: { name: "暮らし" } }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "名前を変える" do
        patch "/api/todo_groups/#{todo_group.id}", params: { todo_group: { name: "暮らし" } }, as: :json

        expect(response).to have_http_status(:ok)
        expect(todo_group.reload.name).to eq("暮らし")
      end

      it "空の名前なら、422 で文言を返す" do
        patch "/api/todo_groups/#{todo_group.id}", params: { todo_group: { name: "" } }, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "グループの名前を入力してください" ])
      end

      it "他の人のグループなら 404 を返し、変えない" do
        others_group = other.todo_groups.first
        patch "/api/todo_groups/#{others_group.id}", params: { todo_group: { name: "暮らし" } }, as: :json

        expect(response).to have_http_status(:not_found)
        expect(others_group.reload.name).to eq("日常")
      end
    end
  end

  describe "POST /api/todo_groups/:todo_group_id/paste" do
    let(:todo_group) { user.todo_groups.first }

    context "未ログインのとき" do
      it "401 を返す" do
        post "/api/todo_groups/#{todo_group.id}/paste", params: { text: "部屋を掃除する" }, as: :json
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "1行1件で登録し、件数を返す" do
        post "/api/todo_groups/#{todo_group.id}/paste", params: { text: "部屋を掃除する\n\n筋トレ" }, as: :json

        expect(response).to have_http_status(:created)
        expect(response.parsed_body).to eq("count" => 2)
        expect(todo_group.todos.order(:id).pluck(:name)).to eq(%w[部屋を掃除する 筋トレ])
      end

      it "1行でも誤りがあれば、1件も登録せず、422 で何行目かを返す" do
        expect { post "/api/todo_groups/#{todo_group.id}/paste", params: { text: "筋トレ\n#{"あ" * 101}" }, as: :json }
          .not_to change(Todo, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "2行目: 名前は100文字以内で入力してください" ])
      end

      it "文が無ければ、422 で文言を返す" do
        post "/api/todo_groups/#{todo_group.id}/paste", params: {}, as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "貼り付ける文を入力してください" ])
      end

      it "他の人のグループなら 404 を返し、登録しない" do
        expect { post "/api/todo_groups/#{other.todo_groups.first.id}/paste", params: { text: "筋トレ" }, as: :json }
          .not_to change(Todo, :count)

        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
