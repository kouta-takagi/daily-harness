class CreateStrategies < ActiveRecord::Migration[8.1]
  def change
    create_table :strategies do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.integer :kind, null: false
      t.text :memo, null: false, default: ""
      t.datetime :archived_at

      t.timestamps
    end
  end
end
