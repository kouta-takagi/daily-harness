# 戦略1つ。レーザーかチャージのどちらかに属する
class Strategy < ApplicationRecord
  include Archivable

  belongs_to :user
  has_many :daily_report_strategies, dependent: :restrict_with_exception

  # 表に無い値を例外にせず、検証の誤りとして返す
  enum :kind, { laser: 0, charge: 1 }, validate: { allow_nil: true }

  normalizes :name, with: ->(name) { name.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }
  normalizes :memo, with: ->(memo) { memo.to_s }, apply_to_nil: true

  validates :name, presence: true, length: { maximum: 100 }
  validates :kind, presence: { message: :required }
  validates :memo, length: { maximum: 10_000 }

  def usage
    Strategy::Usage.index_by_strategy([ self ])[id]
  end

  # 評価がある日の記録を、新しい順に
  def used_records
    daily_report_strategies.used.preload(:daily_report).order(DailyReport.arel_table[:date].desc)
  end
end
