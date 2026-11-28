# 手元で画面を確かめるための、作り物のアカウントとやりたいことと戦略。開発の DB にだけ入れる
return unless Rails.env.development?

user = User.find_by(email: "dev@example.com") ||
  User.create!(email: "dev@example.com", password: "development-only-password")

samples = {
  "日常" => [ [ "英語の記事を1本読む", false ], [ "部屋を掃除する", true ], [ "筋トレのメニューを見直す", false ] ],
  "仕事" => [ [ "日報アプリの要件定義を終える", false ], [ "勉強会の発表資料を作る", false ], [ "Rails 8 の新機能を調べる", false ] ]
}

samples.each do |group_name, todos|
  todo_group = user.todo_groups.find_by!(name: group_name)
  todos.each do |name, routine|
    user.todos.find_or_create_by!(todo_group:, name:) { it.routine = routine }
  end
end

strategies = {
  laser: [ "スマホを時間式の金庫に入れる", "カフェで作業する", "通知をすべて切る" ],
  charge: [ "筋トレをする", "コーヒーを飲む", "画面から目を離して遠くを見る" ]
}

strategies.each do |kind, names|
  names.each { |name| user.strategies.find_or_create_by!(name:) { it.kind = kind } }
end

# 前の日の日報。「前回やらなかった」と「明日の計画を書く」を確かめるため
today = (Time.current.in_time_zone("Asia/Tokyo") - 4.hours).to_date
previous = user.daily_reports.find_or_create_by!(date: today - 1)
if previous.daily_report_todos.none?
  previous.add_todo!(todo_id: user.todos.find_by!(name: "日報アプリの要件定義を終える").id, kind: :highlight)
  previous.add_todo!(todo_id: user.todos.find_by!(name: "英語の記事を1本読む").id, kind: :other)
  previous.add_todo!(todo_id: user.todos.find_by!(name: "部屋を掃除する").id, kind: :other)
  previous.daily_report_todos.highlight.sole.update!(result: :partial, memo: "grill は5回目まで進んだ")
  previous.daily_report_todos.other.ordered.first.update!(result: :not_done)
  previous.daily_report_todos.other.ordered.second.update!(result: :done, memo: "床だけやった")
  previous.daily_report_strategies.create!(strategy: user.strategies.find_by!(name: "カフェで作業する"), rating: 4, impression: "コメダは電源あり")
  previous.daily_report_strategies.create!(strategy: user.strategies.find_by!(name: "筋トレをする"))
  previous.update!(diary: "午前はカフェで集中できた。", gratitude: "店員さんが電源のある席を教えてくれた。")
end
