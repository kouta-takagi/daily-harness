# 完了(ルーチンでなく、どこかの日報の項目の結果が「やった」)を、日報の項目から求める能力
module Todo::Completable
  extend ActiveSupport::Concern

  included do
    has_many :daily_report_todos, dependent: :restrict_with_exception

    scope :completed, -> { where(routine: false, id: DailyReportTodo.done.select(:todo_id)) }
    scope :not_completed, -> { where.not(id: completed.select(:id)) }
    # 最後に「やった」になった日を last_done_on に持たせる。「やった」の項目が無いものは入らない
    scope :with_last_done_on, -> {
      joins(daily_report_todos: :daily_report).merge(DailyReportTodo.done).group(:id)
        .select("todos.*", "MAX(daily_reports.date) AS last_done_on")
    }
    attribute :last_done_on, :date
  end

  def completed?
    !routine? && daily_report_todos.done.exists?
  end
end
