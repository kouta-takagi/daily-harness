require "rails_helper"

RSpec.describe Todo, type: :model do
  let(:user) { create(:user) }
  let(:todo_group) { user.todo_groups.first }
  let(:todo) { build(:todo, user:, todo_group:) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(todo).to be_valid
    end

    it "既定ではルーチンでなく、しまっていない" do
      expect(todo).to have_attributes(routine: false, archived?: false)
    end
  end

  describe "名前" do
    it "空なら invalid" do
      todo.name = ""
      expect(todo).not_to be_valid
    end

    it "前後の空白を、全角の空白も含めて除く" do
      todo.name = "　部屋を掃除する "
      expect(todo.name).to eq("部屋を掃除する")
    end

    it "全角の空白だけなら invalid" do
      todo.name = "　"
      expect(todo).not_to be_valid
    end

    it "絵文字を1文字に数える" do
      todo.name = "😀" * 100
      expect(todo).to be_valid
    end

    it "100文字なら valid" do
      todo.name = "あ" * 100
      expect(todo).to be_valid
    end

    it "101文字なら invalid" do
      todo.name = "あ" * 101
      expect(todo).not_to be_valid
    end

    it "同じアカウントに同じ名前があっても valid" do
      create(:todo, user:, todo_group:, name: "部屋を掃除する")
      todo.name = "部屋を掃除する"
      expect(todo).to be_valid
    end
  end

  describe "グループ" do
    it "他のアカウントのグループなら invalid" do
      todo.todo_group = create(:todo_group)
      expect(todo).not_to be_valid
    end

    it "他のアカウントのグループのときの文言は日本語" do
      todo.todo_group = create(:todo_group)
      todo.valid?
      expect(todo.errors.full_messages).to include("グループを選び直してください")
    end
  end

  describe "しまう" do
    before { todo.save! }

    it "しまった時刻を残す" do
      travel_to Time.zone.local(2026, 11, 28, 21, 0) do
        todo.archive
      end
      expect(todo.reload.archived_at).to eq(Time.zone.local(2026, 11, 28, 21, 0))
    end

    it "もう一度しまっても、最初の時刻のまま" do
      travel_to(Time.zone.local(2026, 11, 28, 21, 0)) { todo.archive }
      travel_to(Time.zone.local(2026, 11, 29, 9, 0)) { todo.archive }
      expect(todo.reload.archived_at).to eq(Time.zone.local(2026, 11, 28, 21, 0))
    end

    it "しまっていないものだけを、しまっていない一覧に出す" do
      archived = create(:todo, :archived, user:, todo_group:)
      expect(Todo.active).to contain_exactly(todo)
      expect(archived).to be_archived
    end

    it "しまったものは直せない" do
      todo.archive
      todo.name = "名前を変える"
      expect(todo).not_to be_valid
    end

    it "しまったものを直そうとしたときの文言は日本語" do
      todo.archive
      todo.routine = true
      todo.valid?
      expect(todo.errors.full_messages).to include("しまったやりたいことは直せません")
    end
  end
end
