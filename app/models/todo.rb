# やりたいこと1件
class Todo < ApplicationRecord
  belongs_to :user
  belongs_to :todo_group

  scope :active, -> { where(archived_at: nil) }

  normalizes :name, with: ->(name) { name.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }

  validates :name, presence: true, length: { maximum: 100 }
  validate :todo_group_owned_by_same_user
  validate :unchanged_once_archived, on: :update

  def archived?
    archived_at.present?
  end

  def archive
    touch(:archived_at) unless archived?
  end

  private

  # 画面から送られたグループの id を、そのまま信じない
  def todo_group_owned_by_same_user
    return if todo_group.nil? || todo_group.user_id == user_id

    errors.add(:todo_group, "を選び直してください")
  end

  def unchanged_once_archived
    return unless archived_at_in_database.present? && changed?

    errors.add(:base, "しまったやりたいことは直せません")
  end
end
