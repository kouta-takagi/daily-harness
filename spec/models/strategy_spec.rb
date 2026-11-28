require "rails_helper"

RSpec.describe Strategy, type: :model do
  let(:user) { create(:user) }
  let(:strategy) { build(:strategy, user:) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(strategy).to be_valid
    end

    it "既定では戦略メモが空で、しまっていない" do
      expect(strategy).to have_attributes(memo: "", archived?: false)
    end
  end

  describe "名前" do
    it "空なら invalid" do
      strategy.name = ""
      expect(strategy).not_to be_valid
    end

    it "前後の空白を、全角の空白も含めて除く" do
      strategy.name = "　カフェで作業する "
      expect(strategy.name).to eq("カフェで作業する")
    end

    it "全角の空白だけなら invalid" do
      strategy.name = "　"
      expect(strategy).not_to be_valid
    end

    it "絵文字を1文字に数える" do
      strategy.name = "😀" * 100
      expect(strategy).to be_valid
    end

    it "100文字なら valid" do
      strategy.name = "あ" * 100
      expect(strategy).to be_valid
    end

    it "101文字なら invalid" do
      strategy.name = "あ" * 101
      expect(strategy).not_to be_valid
    end

    it "同じアカウントに同じ名前があっても valid" do
      create(:strategy, user:, name: "カフェで作業する")
      strategy.name = "カフェで作業する"
      expect(strategy).to be_valid
    end
  end

  describe "種類" do
    it "チャージにできる" do
      strategy.kind = :charge
      expect(strategy).to be_valid
    end

    it "空なら「種類を選んでください」で invalid" do
      strategy.kind = nil
      strategy.valid?
      expect(strategy.errors.full_messages).to eq([ "種類を選んでください" ])
    end

    it "表に無い値なら、例外にせず invalid" do
      strategy.kind = "other"
      strategy.valid?
      expect(strategy.errors.full_messages).to eq([ "種類は一覧から選んでください" ])
    end
  end

  describe "戦略メモ" do
    it "改行と前後の空白をそのまま残す" do
      strategy.memo = " コメダ: 電源あり\n\nスタバ: 混む "
      expect(strategy.memo).to eq(" コメダ: 電源あり\n\nスタバ: 混む ")
    end

    it "nil を送られたら空にする" do
      strategy.memo = nil
      expect(strategy.memo).to eq("")
    end

    it "10,000文字なら valid" do
      strategy.memo = "あ" * 10_000
      expect(strategy).to be_valid
    end

    it "10,001文字なら invalid" do
      strategy.memo = "あ" * 10_001
      expect(strategy).not_to be_valid
    end
  end

  describe "しまう" do
    before { strategy.save! }

    it "しまった時刻を残す" do
      travel_to(Time.zone.local(2026, 11, 28, 21, 0)) { strategy.archive }
      expect(strategy.reload.archived_at).to eq(Time.zone.local(2026, 11, 28, 21, 0))
    end

    it "しまっていないものだけを、しまっていない一覧に出す" do
      create(:strategy, :archived, user:)
      expect(Strategy.active).to contain_exactly(strategy)
    end

    it "しまったものを直そうとしたときの文言は日本語" do
      strategy.archive
      strategy.memo = "書き足す"
      strategy.valid?
      expect(strategy.errors.full_messages).to include("しまった戦略は直せません")
    end
  end
end
