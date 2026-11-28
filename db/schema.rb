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

ActiveRecord::Schema[8.1].define(version: 2026_11_29_100002) do
  create_table "daily_report_strategies", force: :cascade do |t|
    t.integer "daily_report_id", null: false
    t.integer "strategy_id", null: false
    t.integer "rating"
    t.text "impression", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["daily_report_id", "strategy_id"], name: "idx_on_daily_report_id_strategy_id_bde5bbc4ac", unique: true
    t.index ["strategy_id"], name: "index_daily_report_strategies_on_strategy_id"
  end

  create_table "daily_report_todos", force: :cascade do |t|
    t.integer "daily_report_id", null: false
    t.integer "todo_id", null: false
    t.integer "kind", null: false
    t.integer "position", null: false
    t.integer "result"
    t.string "memo", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["daily_report_id", "todo_id"], name: "index_daily_report_todos_on_daily_report_id_and_todo_id", unique: true
    t.index ["daily_report_id"], name: "index_daily_report_todos_on_one_highlight", unique: true, where: "kind = 0"
    t.index ["todo_id"], name: "index_daily_report_todos_on_todo_id"
  end

  create_table "daily_reports", force: :cascade do |t|
    t.integer "user_id", null: false
    t.date "date", null: false
    t.text "diary", default: "", null: false
    t.text "gratitude", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "date"], name: "index_daily_reports_on_user_id_and_date", unique: true
  end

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

  add_foreign_key "daily_report_strategies", "daily_reports"
  add_foreign_key "daily_report_strategies", "strategies"
  add_foreign_key "daily_report_todos", "daily_reports"
  add_foreign_key "daily_report_todos", "todos"
  add_foreign_key "daily_reports", "users"
  add_foreign_key "strategies", "users"
  add_foreign_key "todo_groups", "users"
  add_foreign_key "todos", "todo_groups"
  add_foreign_key "todos", "users"
end
