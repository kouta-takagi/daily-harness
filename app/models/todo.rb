# やりたいこと1件
class Todo < ApplicationRecord
  include Archivable
  include Completable

  belongs_to :user
  belongs_to :todo_group

  normalizes :name, with: ->(name) { name.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }

  validates :name, presence: true, length: { maximum: 100 }
  validate :todo_group_owned_by_same_user

  private

  # 画面から送られたグループの id を、そのまま信じない
  def todo_group_owned_by_same_user
    return if todo_group.nil? || todo_group.user_id == user_id

    errors.add(:todo_group, "を選び直してください")
  end
end
