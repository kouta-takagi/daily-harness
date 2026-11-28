class CreateDailyReportTodos < ActiveRecord::Migration[8.1]
  def change
    create_table :daily_report_todos do |t|
      t.references :daily_report, null: false, foreign_key: true, index: false
      t.references :todo, null: false, foreign_key: true
      t.integer :kind, null: false
      t.integer :position, null: false
      t.integer :result
      t.string :memo, null: false, default: ""

      t.timestamps
    end
    add_index :daily_report_todos, %i[daily_report_id todo_id], unique: true
    # ハイライト(kind が 0)は、日報に1件まで
    add_index :daily_report_todos, :daily_report_id, unique: true, where: "kind = 0",
      name: "index_daily_report_todos_on_one_highlight"
  end
end
