require "rails_helper"

RSpec.describe Todo::Paste, type: :model do
  let(:user) { create(:user) }
  let(:todo_group) { user.todo_groups.first }

  def paste(text)
    described_class.new(user:, todo_group:, text:)
  end

  context "空でない行があるとき" do
    let(:text) { "  部屋を掃除する\n\n- 英語の記事を読む\r\n　筋トレ　\n" }

    it "空でない行を、前後の空白を除いて、行の順に1件ずつ登録する" do
      expect(paste(text).save).to be(true)
      expect(user.todos.order(:id).pluck(:name)).to eq([ "部屋を掃除する", "- 英語の記事を読む", "筋トレ" ])
    end

    it "全部を選んだグループに入れ、ルーチンにしない" do
      paste(text).save
      expect(user.todos.pluck(:todo_group_id, :routine).uniq).to eq([ [ todo_group.id, false ] ])
    end

    it "登録した件数を返す" do
      pasted = paste(text)
      pasted.save
      expect(pasted.count).to eq(3)
    end
  end

  context "空でない行が無いとき" do
    it "登録せず、文言を返す" do
      pasted = paste(" \n　\n")
      expect(pasted.save).to be(false)
      expect(pasted.errors.full_messages).to eq([ "貼り付ける文を入力してください" ])
    end
  end

  context "1行でも誤りがあるとき" do
    let(:text) { "部屋を掃除する\n\n#{"あ" * 101}\n筋トレ" }

    it "1件も登録しない" do
      expect(paste(text).save).to be(false)
      expect(user.todos).to be_empty
    end

    it "貼り付けた文の何行目かを、文言に入れる" do
      pasted = paste(text)
      pasted.save
      expect(pasted.errors.full_messages).to eq([ "3行目: 名前は100文字以内で入力してください" ])
    end
  end

  context "他のアカウントのグループを渡したとき" do
    it "1件も登録しない" do
      pasted = described_class.new(user:, todo_group: create(:user).todo_groups.first, text: "筋トレ")
      expect(pasted.save).to be(false)
      expect(Todo.count).to eq(0)
    end
  end

  context "空でない行が200行のとき" do
    it "登録する" do
      expect(paste((1..200).map { "行#{it}" }.join("\n")).save).to be(true)
    end
  end

  context "空でない行が201行のとき" do
    it "登録せず、文言を返す" do
      pasted = paste((1..201).map { "行#{it}" }.join("\n"))
      expect(pasted.save).to be(false)
      expect(pasted.errors.full_messages).to eq([ "一度に貼り付けられるのは200行までです" ])
    end
  end
end
