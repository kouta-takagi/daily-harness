# 戦略を日報で使った記録の要約。評価がある日だけを、使った日とする
class Strategy::Usage
  attr_reader :use_count, :average_rating, :last_used_on

  # 戦略の id ごとの要約。使ったことの無い戦略も、回数0の要約を引ける
  def self.index_by_strategy(strategies)
    DailyReportStrategy.used.where(strategy: strategies).group(:strategy_id)
      .pluck(:strategy_id, Arel.sql("COUNT(*)"), Arel.sql("SUM(daily_report_strategies.rating)"), DailyReport.arel_table[:date].maximum)
      .to_h { |strategy_id, count, rating_sum, last_used_on| [ strategy_id, new(use_count: count, rating_sum:, last_used_on:) ] }
      .tap { it.default = NONE }
  end

  def initialize(use_count: 0, rating_sum: nil, last_used_on: nil)
    @use_count = use_count
    # 評価は整数なので、有理数で割って小数1桁に四捨五入する(浮動小数の誤差で .5 の切り上げがずれないように)
    @average_rating = rating_sum && Rational(rating_sum, use_count).round(1).to_f
    @last_used_on = last_used_on&.to_date
  end

  NONE = new.freeze
end
