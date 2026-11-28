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
