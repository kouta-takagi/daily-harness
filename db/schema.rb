# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_11_28_141651) do
  create_table "strategies", force: :cascade do |t|
    t.integer "user_id", null: false
    t.string "name", null: false
    t.integer "kind", null: false
    t.text "memo", default: "", null: false
    t.datetime "archived_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_strategies_on_user_id"
  end

  create_table "todo_groups", force: :cascade do |t|
    t.integer "user_id", null: false
    t.string "name", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "name"], name: "index_todo_groups_on_user_id_and_name", unique: true
  end

  create_table "todos", force: :cascade do |t|
    t.integer "user_id", null: false
    t.integer "todo_group_id", null: false
    t.string "name", null: false
    t.boolean "routine", default: false, null: false
    t.datetime "archived_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["todo_group_id"], name: "index_todos_on_todo_group_id"
    t.index ["user_id"], name: "index_todos_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "encrypted_password", null: false
    t.datetime "remember_created_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "strategies", "users"
  add_foreign_key "todo_groups", "users"
  add_foreign_key "todos", "todo_groups"
  add_foreign_key "todos", "users"
end
