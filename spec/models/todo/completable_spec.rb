require "rails_helper"

RSpec.describe Todo::Completable, type: :model do
  let(:user) { create(:user) }
  let(:todo) { create(:todo, user:) }
  let(:routine) { create(:todo, user:, routine: true) }
  let(:report) { create(:daily_report, user:) }

  def record(target, result) = create(:daily_report_todo, daily_report: create(:daily_report, user:), todo: target, result:)

  it "どこかの項目の結果が「やった」なら完了" do
    record(todo, :not_done)
    record(todo, :done)

    expect(todo).to be_completed
    expect(Todo.completed).to eq([ todo ])
    expect(Todo.not_completed).not_to include(todo)
  end

  it "「一部」と「やらなかった」だけなら完了でない" do
    record(todo, :partial)
    record(todo, :not_done)

    expect(todo).not_to be_completed
    expect(Todo.not_completed).to include(todo)
  end

  it "ルーチンは「やった」でも完了でない" do
    record(routine, :done)

    expect(routine).not_to be_completed
    expect(Todo.not_completed).to include(routine)
  end

  it "「やった」を直すと、完了でなくなる" do
    item = record(todo, :done)
    item.update!(result: :partial)

    expect(todo).not_to be_completed
  end

  describe "最後に「やった」になった日" do
    # 完了したやりたいことは項目に入れられないので、項目を全部入れてから結果をつける
    def record_all(records)
      records
        .map { |target, date, result| [ create(:daily_report_todo, daily_report: create(:daily_report, user:, date:), todo: target), result ] }
        .each { |item, result| item.update!(result:) }
    end

    it "「やった」の項目のうち、いちばん新しい日を持つ" do
      record_all([
        [ todo, Date.new(2026, 11, 20), :done ],
        [ todo, Date.new(2026, 11, 25), :done ],
        [ todo, Date.new(2026, 11, 27), :partial ]
      ])

      expect(Todo.completed.with_last_done_on.sole.last_done_on).to eq(Date.new(2026, 11, 25))
    end

    it "「やった」の項目が無いものは入らない" do
      record_all([ [ todo, Date.new(2026, 11, 20), :partial ], [ routine, Date.new(2026, 11, 21), :not_done ] ])

      expect(Todo.with_last_done_on).to be_empty
    end

    it "やりたいことごとに1行にまとまる" do
      other_todo = create(:todo, user:)
      record_all([
        [ todo, Date.new(2026, 11, 20), :done ],
        [ todo, Date.new(2026, 11, 25), :done ],
        [ other_todo, Date.new(2026, 11, 22), :done ]
      ])

      expect(Todo.completed.with_last_done_on.map { [ it.id, it.last_done_on ] })
        .to contain_exactly([ todo.id, Date.new(2026, 11, 25) ], [ other_todo.id, Date.new(2026, 11, 22) ])
    end
  end
end
