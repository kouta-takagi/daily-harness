require "rails_helper"

RSpec.describe DailyReportTodo, type: :model do
  let(:user) { create(:user) }
  let(:report) { create(:daily_report, user:) }
  let(:todo) { create(:todo, user:) }
  let(:item) { build(:daily_report_todo, daily_report: report, todo:) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(item).to be_valid
    end

    it "既定では結果とメモが空" do
      expect(item).to have_attributes(result: nil, memo: "")
    end
  end

  describe "やりたいこと" do
    it "同じ日報に同じやりたいことがあれば invalid" do
      create(:daily_report_todo, daily_report: report, todo:)
      expect(item).not_to be_valid
      expect(item.errors.full_messages).to eq([ "やりたいことはこの日報にすでに入っています" ])
    end

    it "DB の索引でも、同じ日報の同じやりたいことを止める" do
      create(:daily_report_todo, daily_report: report, todo:)
      expect { item.save!(validate: false) }.to raise_error(ActiveRecord::RecordNotUnique)
    end

    it "別の日報に同じやりたいことがあっても valid" do
      create(:daily_report_todo, daily_report: create(:daily_report, user:), todo:)
      expect(item).to be_valid
    end

    it "他の人のやりたいことなら invalid" do
      item.todo = create(:todo)
      expect(item).not_to be_valid
      expect(item.errors.full_messages).to eq([ "やりたいことを選び直してください" ])
    end

    it "無ければ invalid" do
      item.todo_id = 0
      expect(item).not_to be_valid
      expect(item.errors.full_messages).to eq([ "やりたいことを選んでください" ])
    end

    it "しまったものは新しく足せないが、すでに入っている行は直せる" do
      item.save!
      todo.archive
      expect(item.reload.update(result: :partial)).to be(true)

      fresh = build(:daily_report_todo, daily_report: create(:daily_report, user:), todo:)
      expect(fresh).not_to be_valid
      expect(fresh.errors.full_messages).to eq([ "しまったやりたいことは入れられません" ])
    end

    it "完了したものは新しく足せないが、すでに入っている行は直せる" do
      item.update!(result: :done)
      expect(item.update(memo: "やった")).to be(true)

      fresh = build(:daily_report_todo, daily_report: create(:daily_report, user:), todo:)
      expect(fresh).not_to be_valid
      expect(fresh.errors.full_messages).to eq([ "完了したやりたいことは入れられません" ])
    end
  end

  describe "ハイライト" do
    it "1つの日報に2件目は invalid" do
      create(:daily_report_todo, :highlight, daily_report: report)
      item.kind = :highlight
      expect(item).not_to be_valid
      expect(item.errors.full_messages).to eq([ "ハイライトは1つの日報に1件までです" ])
    end

    it "DB の索引でも2件目を止める" do
      create(:daily_report_todo, :highlight, daily_report: report)
      item.kind = :highlight
      expect { item.save!(validate: false) }.to raise_error(ActiveRecord::RecordNotUnique)
    end

    it "その他は何件でも valid" do
      create(:daily_report_todo, daily_report: report)
      expect(item).to be_valid
    end
  end

  describe "結果" do
    it "空に戻せる" do
      item.result = :done
      item.result = nil
      expect(item).to be_valid
    end

    it "表に無い値なら invalid" do
      item.result = "maybe"
      expect(item).not_to be_valid
    end
  end

  describe "メモ" do
    it "200文字なら valid、201文字なら invalid" do
      item.memo = "あ" * 200
      expect(item).to be_valid
      item.memo = "あ" * 201
      expect(item).not_to be_valid
    end
  end

  describe "#move" do
    let!(:first) { create(:daily_report_todo, daily_report: report, position: 1) }
    let!(:second) { create(:daily_report_todo, daily_report: report, position: 2) }
    let!(:third) { create(:daily_report_todo, daily_report: report, position: 3) }

    def order = report.daily_report_todos.other.ordered.to_a

    it "上へ動かすと、上の行と入れ替わる" do
      third.move(:up)
      expect(order).to eq([ first, third, second ])
    end

    it "下へ動かすと、下の行と入れ替わる" do
      first.move(:down)
      expect(order).to eq([ second, first, third ])
    end

    it "端の行は、外へは動かない" do
      first.move(:up)
      third.move(:down)
      expect(order).to eq([ first, second, third ])
    end

    it "動かしている間に、別の端末がその行を外していたら、無い行として止める" do
      stale = DailyReportTodo.find(second.id)
      second.destroy!
      expect { stale.move(:up) }.to raise_error(ActiveRecord::RecordNotFound)
    end

    it "同じ position が並んでいても動く" do
      [ first, second, third ].each { it.update!(position: 5) }
      third.move(:up)
      expect(order).to eq([ first, third, second ])
    end
  end
end
