require "rails_helper"

RSpec.describe "日報の項目の API", type: :request do
  let(:user) { create(:user) }
  let(:other) { create(:user) }
  let(:date) { "2026-11-28" }
  let(:report) { create(:daily_report, user:, date:) }
  let(:todo) { create(:todo, user:, name: "部屋を掃除する") }
  let(:others_report) { create(:daily_report, user: other, date:) }
  let(:others_item) { create(:daily_report_todo, daily_report: others_report, memo: "人の") }
  let(:path) { "/api/daily_reports/#{date}/todos" }

  def add(todo_id, kind = "other") = post(path, params: { daily_report_todo: { todo_id:, kind: } }, as: :json)

  describe "POST /api/daily_reports/:date/todos" do
    context "未ログインのとき" do
      it "401 を返し、何も作らない" do
        expect { add(todo.id) }.not_to change(DailyReportTodo, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "日報が無ければ作り、項目を足した日報全体を返す" do
        expect { add(todo.id, "highlight") }.to change(user.daily_reports, :count).by(1)

        expect(response).to have_http_status(:created)
        expect(response.parsed_body).to include("date" => date)
        expect(response.parsed_body["todos"].sole).to include("kind" => "highlight", "position" => 0, "result" => nil, "memo" => "")
        expect(response.parsed_body["todos"].sole["todo"]).to include("id" => todo.id, "name" => "部屋を掃除する")
      end

      it "日報があれば、その日報に足す" do
        report
        expect { add(todo.id) }.not_to change(DailyReport, :count)
        expect(report.daily_report_todos.sole.todo).to eq(todo)
      end

      it "ハイライトを入れ直すと置き換わる" do
        create(:daily_report_todo, :highlight, daily_report: report)
        add(todo.id, "highlight")

        expect(report.daily_report_todos.highlight.sole.todo).to eq(todo)
      end

      it "他の人のやりたいことなら、422 で文言を返し、日報も作らない" do
        others_todo = create(:todo, user: other)
        expect { add(others_todo.id) }.not_to change(DailyReport, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "やりたいことを選び直してください" ])
      end

      it "無いやりたいことなら、422 を返す" do
        add(0)
        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "やりたいことを選んでください" ])
      end

      it "しまったやりたいことなら、422 を返す" do
        todo.archive
        add(todo.id)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "しまったやりたいことは入れられません" ])
      end

      it "完了したやりたいことなら、422 を返す" do
        create(:daily_report_todo, daily_report: create(:daily_report, user:, date: "2026-11-20"), todo:, result: :done)
        add(todo.id)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "完了したやりたいことは入れられません" ])
      end

      it "すでに入っているやりたいことなら、422 を返す" do
        create(:daily_report_todo, daily_report: report, todo:)
        expect { add(todo.id, "highlight") }.not_to change(DailyReportTodo, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "やりたいことはこの日報にすでに入っています" ])
      end

      it "検証をすり抜けて一意の索引で止まったら、422 で文言を返す" do
        # 2台から同時に足した時の、検証の後の INSERT の衝突は1本の流れでは起こせないので、衝突した形にする
        allow_any_instance_of(DailyReportTodo).to receive(:save!).and_raise(ActiveRecord::RecordNotUnique)
        add(todo.id)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "この日報にすでに入っています" ])
      end

      it "形のおかしい日付なら、404 を返し、日報を作らない" do
        expect { post "/api/daily_reports/2026-13-40/todos", params: { daily_report_todo: { todo_id: todo.id, kind: "other" } }, as: :json }
          .not_to change(DailyReport, :count)
        expect(response).to have_http_status(:not_found)
      end

      it "表に無い種類なら、422 を返す" do
        add(todo.id, "maybe")
        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "種類は一覧から選んでください" ])
      end
    end
  end

  describe "PATCH /api/daily_reports/:date/todos/:id" do
    let(:item) { create(:daily_report_todo, daily_report: report, todo:) }

    def change_item(target, attributes) = patch("#{path}/#{target.id}", params: { daily_report_todo: attributes }, as: :json)

    context "未ログインのとき" do
      it "401 を返す" do
        change_item(item, { result: "done" })
        expect(response).to have_http_status(:unauthorized)
        expect(item.reload.result).to be_nil
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "送った項目だけを変え、日報全体を返す" do
        item.update!(memo: "床だけ")
        change_item(item, { result: "partial" })

        expect(response).to have_http_status(:ok)
        expect(item.reload).to have_attributes(result: "partial", memo: "床だけ")
        expect(response.parsed_body["todos"].sole).to include("result" => "partial")
      end

      it "結果を空に戻せる" do
        item.update!(result: :done)
        change_item(item, { result: nil })

        expect(item.reload.result).to be_nil
      end

      it "メモが200文字を超えたら、422 で文言を返す" do
        change_item(item, { memo: "あ" * 201 })

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body).to eq("errors" => [ "メモは200文字以内で入力してください" ])
      end

      it "しまったやりたいことの行も、結果を直せる" do
        item
        todo.archive
        change_item(item, { result: "done" })

        expect(response).to have_http_status(:ok)
        expect(item.reload.result).to eq("done")
      end

      it "外した行なら、404 を返す" do
        item.destroy!
        change_item(item, { result: "done" })
        expect(response).to have_http_status(:not_found)
      end

      it "日報が無い日なら、404 を返し、日報を作らない" do
        item
        expect { patch "/api/daily_reports/2026-11-29/todos/#{item.id}", params: { daily_report_todo: { memo: "床" } }, as: :json }
          .not_to change(DailyReport, :count)
        expect(response).to have_http_status(:not_found)
        expect(item.reload.memo).to eq("")
      end

      it "他の人の項目の id なら、404 を返し、変えない" do
        report
        change_item(others_item, { memo: "書き換え" })

        expect(response).to have_http_status(:not_found)
        expect(others_item.reload.memo).to eq("人の")
      end
    end
  end

  describe "DELETE /api/daily_reports/:date/todos/:id" do
    let!(:item) { create(:daily_report_todo, daily_report: report, todo:) }

    context "未ログインのとき" do
      it "401 を返し、外さない" do
        expect { delete "#{path}/#{item.id}", as: :json }.not_to change(DailyReportTodo, :count)
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "行を外し、日報全体を返す。やりたいことは残る" do
        delete "#{path}/#{item.id}", as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["todos"]).to eq([])
        expect(todo.reload).to be_present
      end

      it "もう外した行なら、404 を返す" do
        item.destroy!
        delete "#{path}/#{item.id}", as: :json
        expect(response).to have_http_status(:not_found)
      end

      it "他の人の項目の id なら、404 を返し、外さない" do
        others_item
        expect { delete "#{path}/#{others_item.id}", as: :json }.not_to change(DailyReportTodo, :count)
        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe "PATCH /api/daily_reports/:date/todos/:todo_id/position" do
    let!(:first) { create(:daily_report_todo, daily_report: report, position: 1) }
    let!(:second) { create(:daily_report_todo, daily_report: report, position: 2) }

    def move(target, direction) = patch("#{path}/#{target.id}/position", params: { direction: }, as: :json)

    context "未ログインのとき" do
      it "401 を返す" do
        move(second, "up")
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "ログインしているとき" do
      before { sign_in user }

      it "隣の行と入れ替え、日報全体を返す" do
        move(second, "up")

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["todos"].pluck("id")).to eq([ second.id, first.id ])
      end

      it "ハイライトの行なら、404 を返す" do
        highlight = create(:daily_report_todo, :highlight, daily_report: report)
        move(highlight, "down")
        expect(response).to have_http_status(:not_found)
      end

      it "他の人の項目の id なら、404 を返し、動かさない" do
        others_first = create(:daily_report_todo, daily_report: others_report, position: 1)
        others_item.update!(position: 2)
        move(others_item, "up")

        expect(response).to have_http_status(:not_found)
        expect(others_report.daily_report_todos.other.ordered.pluck(:id)).to eq([ others_first.id, others_item.id ])
      end

      it "日報が無い日なら、404 を返し、日報を作らない" do
        expect { patch "/api/daily_reports/2026-11-29/todos/#{first.id}/position", params: { direction: "up" }, as: :json }
          .not_to change(DailyReport, :count)
        expect(response).to have_http_status(:not_found)
      end
    end
  end
end
