class CreateTodos < ActiveRecord::Migration[8.1]
  def change
    create_table :todos do |t|
      t.references :user, null: false, foreign_key: true
      t.references :todo_group, null: false, foreign_key: true
      t.string :name, null: false
      t.boolean :routine, null: false, default: false
      t.datetime :archived_at

      t.timestamps
    end
  end
end
