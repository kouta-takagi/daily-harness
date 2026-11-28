require "rails_helper"

RSpec.describe DailyReportStrategy, type: :model do
  let(:user) { create(:user) }
  let(:report) { create(:daily_report, user:) }
  let(:strategy) { create(:strategy, user:) }
  let(:item) { build(:daily_report_strategy, daily_report: report, strategy:) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(item).to be_valid
    end

    it "既定では評価と感想が空" do
      expect(item).to have_attributes(rating: nil, impression: "")
    end
  end

  describe "戦略" do
    it "同じ日報に同じ戦略があれば invalid" do
      create(:daily_report_strategy, daily_report: report, strategy:)
      expect(item).not_to be_valid
      expect(item.errors.full_messages).to eq([ "戦略はこの日報にすでに入っています" ])
    end

    it "DB の索引でも、同じ日報の同じ戦略を止める" do
      create(:daily_report_strategy, daily_report: report, strategy:)
      expect { item.save!(validate: false) }.to raise_error(ActiveRecord::RecordNotUnique)
    end

    it "他の人の戦略なら invalid" do
      item.strategy = create(:strategy)
      expect(item).not_to be_valid
      expect(item.errors.full_messages).to eq([ "戦略を選び直してください" ])
    end

    it "しまったものは新しく足せないが、すでに入っている行は直せる" do
      item.save!
      strategy.archive
      expect(item.reload.update(rating: 3)).to be(true)

      fresh = build(:daily_report_strategy, daily_report: create(:daily_report, user:), strategy:)
      expect(fresh).not_to be_valid
      expect(fresh.errors.full_messages).to eq([ "しまった戦略は入れられません" ])
    end
  end

  describe "評価" do
    it "1から5なら valid" do
      [ 1, 5 ].each do |rating|
        item.rating = rating
        expect(item).to be_valid
      end
    end

    it "0や6なら invalid" do
      [ 0, 6 ].each do |rating|
        item.rating = rating
        expect(item).not_to be_valid
      end
    end

    it "空なら valid" do
      item.rating = nil
      expect(item).to be_valid
    end
  end

  describe "感想" do
    it "改行と前後の空白をそのまま残し、1,000文字までなら valid" do
      item.impression = " よかった\n"
      expect(item.impression).to eq(" よかった\n")
      item.impression = "あ" * 1_000
      expect(item).to be_valid
      item.impression = "あ" * 1_001
      expect(item).not_to be_valid
    end
  end
end
