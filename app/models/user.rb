# アカウント。新規登録とパスワードの再設定は、メールの送信サービスを入れるまで持たない
class User < ApplicationRecord
  devise :database_authenticatable, :rememberable, :validatable
end
