class CreateDailyReportStrategies < ActiveRecord::Migration[8.1]
  def change
    create_table :daily_report_strategies do |t|
      t.references :daily_report, null: false, foreign_key: true, index: false
      t.references :strategy, null: false, foreign_key: true
      t.integer :rating
      t.text :impression, null: false, default: ""

      t.timestamps
    end
    add_index :daily_report_strategies, %i[daily_report_id strategy_id], unique: true
  end
end
