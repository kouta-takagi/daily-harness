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
end
