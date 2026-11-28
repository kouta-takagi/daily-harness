class CreateTodoGroups < ActiveRecord::Migration[8.1]
  def change
    create_table :todo_groups do |t|
      t.references :user, null: false, foreign_key: true, index: false
      t.string :name, null: false

      t.timestamps
    end
    add_index :todo_groups, %i[user_id name], unique: true
  end
end
