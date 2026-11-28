# しまう(選ぶ一覧から外すが、消さずに残す)能力
module Archivable
  extend ActiveSupport::Concern

  included do
    scope :active, -> { where(archived_at: nil) }

    validate :unchanged_once_archived, on: :update
  end

  def archived?
    archived_at.present?
  end

  def archive
    touch(:archived_at) unless archived?
  end

  private

  def unchanged_once_archived
    return unless archived_at_in_database.present? && changed?

    errors.add(:base, "しまった#{model_name.human}は直せません")
  end
end
