# アカウント。新規登録とパスワードの再設定は、メールの送信サービスを入れるまで持たない
class User < ApplicationRecord
  FIRST_TODO_GROUP_NAMES = %w[日常 仕事].freeze

  devise :database_authenticatable, :rememberable, :validatable

  has_many :todo_groups, dependent: :restrict_with_exception
  has_many :todos, dependent: :restrict_with_exception
  has_many :strategies, dependent: :restrict_with_exception
  has_many :daily_reports, dependent: :restrict_with_exception

  # どの作り方で作ったアカウントも、同じグループから始める
  after_create :create_first_todo_groups

  private

  def create_first_todo_groups
    FIRST_TODO_GROUP_NAMES.each { |name| todo_groups.create!(name:) }
  end
end
