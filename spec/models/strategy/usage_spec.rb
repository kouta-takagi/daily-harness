require "rails_helper"

RSpec.describe Strategy::Usage, type: :model do
  let(:user) { create(:user) }
  let(:strategy) { create(:strategy, user:) }

  def use(strategy, on:, rating:, impression: "")
    report = strategy.user.daily_reports.find_or_create_by!(date: on)
    create(:daily_report_strategy, daily_report: report, strategy:, rating:, impression:)
  end

  describe ".index_by_strategy" do
    it "評価がある日だけを、使った日として数える" do
      use(strategy, on: "2026-11-26", rating: 4)
      use(strategy, on: "2026-11-27", rating: nil)
      use(strategy, on: "2026-11-28", rating: 3)

      usage = described_class.index_by_strategy([ strategy ])[strategy.id]

      expect(usage).to have_attributes(use_count: 2, average_rating: 3.5, last_used_on: Date.new(2026, 11, 28))
    end

    it "平均の評価は、小数1桁に四捨五入する" do
      use(strategy, on: "2026-11-26", rating: 4)
      use(strategy, on: "2026-11-27", rating: 4)
      use(strategy, on: "2026-11-28", rating: 3)
      use(strategy, on: "2026-11-29", rating: 4)

      expect(described_class.index_by_strategy([ strategy ])[strategy.id].average_rating).to eq(3.8)
    end

    it "最後に使った日は、評価がある日のうち、いちばん新しい日付にする" do
      use(strategy, on: "2026-11-28", rating: 2)
      use(strategy, on: "2026-11-20", rating: 5)
      use(strategy, on: "2026-11-29", rating: nil)

      expect(described_class.index_by_strategy([ strategy ])[strategy.id].last_used_on).to eq(Date.new(2026, 11, 28))
    end

    it "使ったことの無い戦略は、回数0、平均と最後に使った日を空にする" do
      use(strategy, on: "2026-11-28", rating: nil)

      expect(described_class.index_by_strategy([ strategy ])[strategy.id]).to have_attributes(use_count: 0, average_rating: nil, last_used_on: nil)
    end

    it "戦略ごとに分けて数える" do
      another = create(:strategy, user:)
      use(strategy, on: "2026-11-28", rating: 5)
      use(another, on: "2026-11-28", rating: 1)
      use(another, on: "2026-11-29", rating: 2)

      usages = described_class.index_by_strategy([ strategy, another ])

      expect(usages[strategy.id].use_count).to eq(1)
      expect(usages[another.id]).to have_attributes(use_count: 2, average_rating: 1.5)
    end

    it "戦略の持ち主でない人の日報の記録は数えない" do
      use(strategy, on: "2026-11-28", rating: 5)
      others_report = create(:daily_report, user: create(:user), date: "2026-11-29")
      # 持ち主の検証をすり抜けて入った行があっても、数に入れない
      build(:daily_report_strategy, daily_report: others_report, strategy:, rating: 1).save!(validate: false)

      expect(described_class.index_by_strategy([ strategy ])[strategy.id]).to have_attributes(use_count: 1, average_rating: 5.0)
    end
  end
end
