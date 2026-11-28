require "rails_helper"

RSpec.describe DailyReport, type: :model do
  let(:user) { create(:user) }
  let(:report) { build(:daily_report, user:, date: Date.new(2026, 11, 28)) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(report).to be_valid
    end

    it "既定では日記と感謝が空" do
      expect(report).to have_attributes(diary: "", gratitude: "")
    end
  end

  describe "日付" do
    it "空なら invalid" do
      report.date = nil
      expect(report).not_to be_valid
    end

    it "同じアカウントに同じ日付があれば invalid" do
      create(:daily_report, user:, date: report.date)
      expect(report).not_to be_valid
    end

    it "DB の索引でも、同じアカウントの同じ日付を止める" do
      create(:daily_report, user:, date: report.date)
      expect { report.save!(validate: false) }.to raise_error(ActiveRecord::RecordNotUnique)
    end

    it "別のアカウントに同じ日付があっても valid" do
      create(:daily_report, date: report.date)
      expect(report).to be_valid
    end
  end

  describe "日記と感謝" do
    it "改行と前後の空白をそのまま残す" do
      report.diary = " 午前は\n集中できた "
      expect(report.diary).to eq(" 午前は\n集中できた ")
    end

    it "日記は10,000文字なら valid、10,001文字なら invalid" do
      report.diary = "あ" * 10_000
      expect(report).to be_valid
      report.diary = "あ" * 10_001
      expect(report).not_to be_valid
    end

    it "感謝は1,000文字なら valid、1,001文字なら invalid" do
      report.gratitude = "あ" * 1_000
      expect(report).to be_valid
      report.gratitude = "あ" * 1_001
      expect(report).not_to be_valid
    end
  end

  describe ".write" do
    let(:todo) { create(:todo, user:) }

    context "その日の日報が無いとき" do
      it "日報を作って書く" do
        written = user.daily_reports.write(report.date) { it.add_todo!(todo_id: todo.id, kind: :highlight) }

        expect(written).to be_persisted
        expect(written.daily_report_todos.sole.todo).to eq(todo)
      end

      it "書いた物が保存できなければ、日報も作らない" do
        expect {
          user.daily_reports.write(report.date) { it.add_todo!(todo_id: nil, kind: :highlight) }
        }.to raise_error(ActiveRecord::RecordInvalid)
        expect(DailyReport.where(user:)).not_to exist
      end
    end

    context "日報が無いと読んだ後に、別の端末がその日の日報を作ったとき" do
      it "日付の一意の検証で止まった後に、できた日報を取り直して書く" do
        # 2台の書き込みが重なる時を1本の流れで作るため、読んだ直後に別の端末が作った形にする
        other_device = nil
        allow(DailyReport).to receive(:find_by).and_wrap_original do |original, *args, **kwargs|
          next original.call(*args, **kwargs) if other_device

          other_device = create(:daily_report, user:, date: report.date)
          nil
        end

        written = user.daily_reports.write(report.date) { it.add_todo!(todo_id: todo.id, kind: :other) }

        expect(written).to eq(other_device)
        expect(DailyReport.where(user:).count).to eq(1)
        expect(other_device.daily_report_todos.sole.todo).to eq(todo)
      end
    end

    context "日付の検証を通った後に、別の端末が同じ日付の日報を作ったとき" do
      it "一意の索引で止まった後に、できた日報を取り直して書く" do
        # 検証と INSERT の間に割り込まれた形は1本の流れでは作れないので、INSERT で衝突した形にする
        other_device = create(:daily_report, user:, date: report.date)
        first_lookup = true
        allow(DailyReport).to receive(:find_by).and_wrap_original do |original, *args, **kwargs|
          next original.call(*args, **kwargs) unless first_lookup

          first_lookup = false
          nil
        end
        allow(DailyReport).to receive(:create!).and_raise(ActiveRecord::RecordNotUnique)

        written = user.daily_reports.write(report.date) { it.add_todo!(todo_id: todo.id, kind: :other) }

        expect(written).to eq(other_device)
        expect(other_device.daily_report_todos.sole.todo).to eq(todo)
      end
    end

    context "その日の日報があるとき" do
      it "その日報に書き、日報を増やさない" do
        report.save!
        expect {
          user.daily_reports.write(report.date) { it.add_todo!(todo_id: todo.id, kind: :other) }
        }.not_to change(DailyReport, :count)
        expect(report.daily_report_todos.count).to eq(1)
      end
    end
  end

  describe "#add_todo!" do
    before { report.save! }

    let(:first) { create(:todo, user:) }
    let(:second) { create(:todo, user:) }

    it "その他は末尾に付く" do
      report.add_todo!(todo_id: first.id, kind: :other)
      report.add_todo!(todo_id: second.id, kind: :other)

      expect(report.daily_report_todos.ordered.map(&:todo)).to eq([ first, second ])
      expect(report.daily_report_todos.ordered.map(&:position)).to eq([ 1, 2 ])
    end

    it "新しいハイライトが保存できなければ、前のハイライトも消さない" do
      report.add_todo!(todo_id: first.id, kind: :highlight)
      report.add_todo!(todo_id: second.id, kind: :other)

      expect { report.add_todo!(todo_id: second.id, kind: :highlight) }.to raise_error(ActiveRecord::RecordInvalid)
      expect(report.daily_report_todos.highlight.sole.todo).to eq(first)
    end

    it "ハイライトを入れ直すと置き換わる" do
      report.add_todo!(todo_id: first.id, kind: :highlight)
      report.add_todo!(todo_id: second.id, kind: :highlight)

      expect(report.daily_report_todos.highlight.sole).to have_attributes(todo: second, position: 0)
    end
  end

  describe "#carry_strategies_over" do
    before { report.save! }

    let(:next_date) { Date.new(2026, 11, 29) }
    let(:rated) { create(:strategy, user:) }
    let(:unrated) { create(:strategy, user:) }

    it "評価が空の物も含めて、次の日へ写す。評価と感想は写さない" do
      report.daily_report_strategies.create!(strategy: rated, rating: 4, impression: "よかった")
      report.daily_report_strategies.create!(strategy: unrated)

      next_report = report.carry_strategies_over

      expect(next_report).to have_attributes(date: next_date, persisted?: true)
      expect(next_report.daily_report_strategies.order(:id).map { [ it.strategy, it.rating, it.impression ] })
        .to eq([ [ rated, nil, "" ], [ unrated, nil, "" ] ])
    end

    it "しまった戦略と、次の日にすでにある戦略は写さない" do
      archived = create(:strategy, user:)
      report.daily_report_strategies.create!(strategy: rated)
      report.daily_report_strategies.create!(strategy: unrated)
      report.daily_report_strategies.create!(strategy: archived)
      archived.archive
      existing = create(:daily_report, user:, date: next_date)
      existing.daily_report_strategies.create!(strategy: rated, rating: 2)

      report.carry_strategies_over

      expect(existing.daily_report_strategies.order(:id).map { [ it.strategy, it.rating ] }).to eq([ [ rated, 2 ], [ unrated, nil ] ])
    end

    it "写す物が無ければ、次の日の日報を作らない" do
      next_report = nil
      expect { next_report = report.carry_strategies_over }.not_to change(DailyReport, :count)
      expect(next_report).to have_attributes(date: next_date, new_record?: true)
    end

    it "月末は次の月の1日へ、年末は次の年の1月1日へ写す" do
      month_end = create(:daily_report, user:, date: Date.new(2026, 11, 30))
      month_end.daily_report_strategies.create!(strategy: rated)
      year_end = create(:daily_report, user:, date: Date.new(2026, 12, 31))
      year_end.daily_report_strategies.create!(strategy: rated)

      expect(month_end.carry_strategies_over.date).to eq(Date.new(2026, 12, 1))
      expect(year_end.carry_strategies_over.date).to eq(Date.new(2027, 1, 1))
    end
  end

  describe "#previous" do
    it "表示中の日より前で、項目を持つ、いちばん新しい日報を返す" do
      with_item = create(:daily_report, user:, date: Date.new(2026, 11, 26))
      create(:daily_report_todo, daily_report: with_item)
      strategy_only = create(:daily_report, user:, date: Date.new(2026, 11, 27))
      create(:daily_report_strategy, daily_report: strategy_only)
      later = create(:daily_report, user:, date: Date.new(2026, 11, 29))
      create(:daily_report_todo, daily_report: later)

      expect(report.previous).to eq(with_item)
    end

    it "表示中の日と同じ日付の日報は、前回にしない" do
      report.save!
      create(:daily_report_todo, daily_report: report)

      expect(report.previous).to be_nil
    end

    it "他の人の日報は見ない" do
      others = create(:daily_report, date: Date.new(2026, 11, 27))
      create(:daily_report_todo, daily_report: others)

      expect(report.previous).to be_nil
    end
  end

  describe "#unfinished_todos" do
    let(:previous) { create(:daily_report, user:, date: Date.new(2026, 11, 27)) }

    it "「やらなかった」と「一部」の項目のうち、しまっておらず完了していないものを、ハイライト、その他の順に返す" do
      not_done = create(:daily_report_todo, daily_report: previous, result: :not_done, position: 2).todo
      partial = create(:daily_report_todo, daily_report: previous, result: :partial, position: 1).todo
      highlight = create(:daily_report_todo, :highlight, daily_report: previous, result: :not_done).todo
      create(:daily_report_todo, daily_report: previous, result: :done)
      create(:daily_report_todo, daily_report: previous, result: nil)
      archived = create(:daily_report_todo, daily_report: previous, result: :not_done).todo
      archived.archive
      completed_elsewhere = create(:daily_report_todo, daily_report: previous, result: :partial).todo
      create(:daily_report_todo, daily_report: report.tap(&:save!), todo: completed_elsewhere, result: :done)

      expect(previous.unfinished_todos).to eq([ highlight, partial, not_done ])
    end
  end
end
