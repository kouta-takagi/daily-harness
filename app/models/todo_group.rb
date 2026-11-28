# やりたいことを分ける区分
class TodoGroup < ApplicationRecord
  belongs_to :user
  has_many :todos, dependent: :restrict_with_exception

  normalizes :name, with: ->(name) { name.gsub(/\A[[:space:]]+|[[:space:]]+\z/, "") }

  validates :name, presence: true, length: { maximum: 20 }, uniqueness: { scope: :user_id }
end
