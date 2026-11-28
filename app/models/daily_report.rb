# 1日1件の日報。その日の計画(項目と戦略)と、夜の振り返りを持つ
class DailyReport < ApplicationRecord
  DIARY_MAX = 10_000
  GRATITUDE_MAX = 1_000

  belongs_to :user
  has_many :daily_report_todos, dependent: :restrict_with_exception
  has_many :daily_report_strategies, dependent: :restrict_with_exception

  normalizes :diary, :gratitude, with: ->(text) { text.to_s }, apply_to_nil: true

  validates :date, presence: true, uniqueness: { scope: :user_id }
  validates :diary, length: { maximum: DIARY_MAX }
  validates :gratitude, length: { maximum: GRATITUDE_MAX }

  # 日報が無ければ作って書く。書いた物が保存できなければ、作った日報も残さない。
  # 2台から同時にはじめて書いても、一意の索引で1件にまとまる
  def self.write(date)
    transaction do
      (find_by(date:) || create_or_find_by!(date:)).tap { yield it }
    end
  end

  # 項目を足す。ハイライトは入れ直すと置き換わり、その他は末尾に付く
  def add_todo!(todo_id:, kind:)
    item = daily_report_todos.build(todo_id:, kind:)
    daily_report_todos.highlight.destroy_all if item.highlight?
    item.position = item.highlight? ? 0 : next_other_position
    item.save!
  end

  # 表示中の日の戦略のうち、しまっておらず次の日にまだ無いものを、次の日へ写す。
  # 写す物が無ければ次の日の日報を作らず、作っていない日報を返す
  def carry_strategies_over
    next_report = user.daily_reports.find_or_initialize_by(date: date.next_day)
    strategy_ids = daily_report_strategies.joins(:strategy).merge(Strategy.active).order(:id).pluck(:strategy_id) -
      next_report.daily_report_strategies.pluck(:strategy_id)
    return next_report if strategy_ids.empty?

    user.daily_reports.write(next_report.date) do |report|
      strategy_ids.each { report.daily_report_strategies.create!(strategy_id: it) }
    end
  end

  # 表示中の日より前で、項目を1つ以上持つ、いちばん新しい日報
  def previous
    user.daily_reports.where(date: ...date).where(id: DailyReportTodo.select(:daily_report_id)).order(date: :desc).first
  end

  # 「やらなかった」「一部」の項目のやりたいことのうち、まだ選べるもの
  def unfinished_todos
    Todo.active.not_completed
      .joins(:daily_report_todos).merge(daily_report_todos.unfinished)
      .order("daily_report_todos.kind", "daily_report_todos.position", "daily_report_todos.id")
  end

  private

  def next_other_position
    (daily_report_todos.other.maximum(:position) || 0) + 1
  end
end
