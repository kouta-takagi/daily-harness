class CreateDailyReports < ActiveRecord::Migration[8.1]
  def change
    create_table :daily_reports do |t|
      t.references :user, null: false, foreign_key: true, index: false
      t.date :date, null: false
      t.text :diary, null: false, default: ""
      t.text :gratitude, null: false, default: ""

      t.timestamps
    end
    add_index :daily_reports, %i[user_id date], unique: true
  end
end
