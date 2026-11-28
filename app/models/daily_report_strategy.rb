# 日報で使った戦略1つと、その評価と感想
class DailyReportStrategy < ApplicationRecord
  IMPRESSION_MAX = 1_000

  belongs_to :daily_report
  belongs_to :strategy

  # 評価がある日だけを、使った日とする。指す戦略の持ち主の日報だけを数える
  scope :used, -> {
    where.not(rating: nil).joins(:daily_report, :strategy)
      .where(DailyReport.arel_table[:user_id].eq(Strategy.arel_table[:user_id]))
  }

  normalizes :impression, with: ->(impression) { impression.to_s }, apply_to_nil: true

  validates :rating, inclusion: { in: 1..5 }, allow_nil: true
  validates :impression, length: { maximum: IMPRESSION_MAX }
  validates :strategy_id, uniqueness: { scope: :daily_report_id, message: "はこの日報にすでに入っています" }
  validate :strategy_owned_by_report_owner
  validate :strategy_not_archived, on: :create

  private

  # 画面から送られた戦略の id を、そのまま信じない
  def strategy_owned_by_report_owner
    return if strategy.nil? || daily_report.nil? || strategy.user_id == daily_report.user_id

    errors.add(:strategy, "を選び直してください")
  end

  def strategy_not_archived
    errors.add(:base, "しまった戦略は入れられません") if strategy&.archived?
  end
end
