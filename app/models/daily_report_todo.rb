# 日報の項目。計画に入れたハイライトかその他の1件で、やりたいことを1つ指す
class DailyReportTodo < ApplicationRecord
  MEMO_MAX = 200

  belongs_to :daily_report
  belongs_to :todo

  # 表に無い値を例外にせず、検証の誤りとして返す
  enum :kind, { highlight: 0, other: 1 }, validate: { allow_nil: true }
  enum :result, { done: 0, partial: 1, not_done: 2 }, validate: { allow_nil: true }

  scope :ordered, -> { order(:kind, :position, :id) }
  scope :unfinished, -> { where(result: %i[partial not_done]) }

  normalizes :memo, with: ->(memo) { memo.to_s }, apply_to_nil: true

  validates :kind, presence: { message: :required }
  validates :position, presence: true
  validates :memo, length: { maximum: MEMO_MAX }
  validates :todo_id, uniqueness: { scope: :daily_report_id, message: "はこの日報にすでに入っています" }
  validate :single_highlight_per_report
  validate :todo_owned_by_report_owner
  validate :todo_not_archived, on: :create
  validate :todo_not_completed, on: :create

  # 隣のその他と入れ替える。並びは (position, id) の順なので、同じ position が並んでいても動くよう、振り直してから入れ替える
  def move(direction)
    siblings = daily_report.daily_report_todos.other.ordered.includes(:todo).to_a
    # 並べ替えている間に、別の端末がこの行を外した
    index = siblings.index(self) or raise ActiveRecord::RecordNotFound
    target = index + { "up" => -1, "down" => 1 }.fetch(direction.to_s, 0)
    return if target == index || target.negative? || target >= siblings.size

    siblings[index], siblings[target] = siblings[target], siblings[index]
    transaction do
      siblings.each.with_index(1) { |sibling, position| sibling.update!(position:) }
    end
  end

  private

  def single_highlight_per_report
    return unless highlight? && self.class.highlight.where(daily_report_id:).where.not(id:).exists?

    errors.add(:base, "ハイライトは1つの日報に1件までです")
  end

  # 画面から送られたやりたいことの id を、そのまま信じない
  def todo_owned_by_report_owner
    return if todo.nil? || daily_report.nil? || todo.user_id == daily_report.user_id

    errors.add(:todo, "を選び直してください")
  end

  def todo_not_archived
    errors.add(:base, "しまったやりたいことは入れられません") if todo&.archived?
  end

  def todo_not_completed
    errors.add(:base, "完了したやりたいことは入れられません") if todo&.completed?
  end
end
