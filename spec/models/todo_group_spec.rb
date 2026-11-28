require "rails_helper"

RSpec.describe TodoGroup, type: :model do
  let(:user) { create(:user) }
  let(:todo_group) { build(:todo_group, user:) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(todo_group).to be_valid
    end
  end

  describe "名前" do
    it "空なら invalid" do
      todo_group.name = ""
      expect(todo_group).not_to be_valid
    end

    it "全角の空白だけなら invalid" do
      todo_group.name = "　"
      expect(todo_group).not_to be_valid
    end

    it "前後の空白を、全角の空白も含めて除く" do
      todo_group.name = " 　趣味　 "
      expect(todo_group.name).to eq("趣味")
    end

    it "20文字なら valid" do
      todo_group.name = "あ" * 20
      expect(todo_group).to be_valid
    end

    it "21文字なら invalid" do
      todo_group.name = "あ" * 21
      expect(todo_group).not_to be_valid
    end

    it "絵文字を1文字に数える" do
      todo_group.name = "😀" * 20
      expect(todo_group).to be_valid
    end

    it "同じアカウントに同じ名前があれば invalid" do
      create(:todo_group, user:, name: "趣味")
      todo_group.name = "趣味"
      expect(todo_group).not_to be_valid
    end

    it "別のアカウントに同じ名前があっても valid" do
      create(:todo_group, name: "趣味")
      todo_group.name = "趣味"
      expect(todo_group).to be_valid
    end

    it "エラーの文言は日本語" do
      todo_group.name = ""
      todo_group.valid?
      expect(todo_group.errors.full_messages).to include("グループの名前を入力してください")
    end
  end
end
