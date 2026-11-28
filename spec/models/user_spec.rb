require "rails_helper"

RSpec.describe User, type: :model do
  let(:user) { build(:user) }

  describe "ファクトリ" do
    it "既定の値で valid" do
      expect(user).to be_valid
    end
  end

  describe "バリデーション" do
    it "メールアドレスが空なら invalid" do
      user.email = ""
      expect(user).not_to be_valid
    end

    it "メールアドレスの形でなければ invalid" do
      user.email = "not-an-email"
      expect(user).not_to be_valid
    end

    it "同じメールアドレスのアカウントが既にあれば、大文字と小文字が違っても invalid" do
      create(:user, email: "me@example.com")
      user.email = "ME@example.com"
      expect(user).not_to be_valid
    end

    it "パスワードが11文字なら invalid" do
      user.password = "a" * 11
      expect(user).not_to be_valid
    end

    it "パスワードが12文字なら valid" do
      user.password = "a" * 12
      expect(user).to be_valid
    end

    it "パスワードが72文字なら valid" do
      user.password = "a" * 72
      expect(user).to be_valid
    end

    it "パスワードが73文字なら invalid" do
      user.password = "a" * 73
      expect(user).not_to be_valid
    end

    it "確認のパスワードが違えば invalid" do
      user.password_confirmation = "another-horse-battery"
      expect(user).not_to be_valid
    end

    it "エラーの文言は日本語" do
      user.password = "short"
      user.valid?
      expect(user.errors.full_messages).to include("パスワードは12文字以上で入力してください")
    end
  end

  describe "最初のグループ" do
    it "作った時に「日常」「仕事」をこの順で作る" do
      user.save!
      expect(user.todo_groups.order(:id).pluck(:name)).to eq(%w[日常 仕事])
    end

    it "直して保存しても、グループを足さない" do
      user.save!
      user.update!(email: "renamed@example.com")
      expect(user.todo_groups.count).to eq(2)
    end
  end
end
