namespace :user do
  desc "アカウントを作る(メールアドレスとパスワードを、画面に出さずに聞く)"
  task create: :environment do
    # パスワードを打っても画面に出さないために、端末からだけ受け付ける
    abort "端末から打ってください(パスワードを画面に出さずに聞くため)" unless $stdin.tty?

    require "io/console"
    print "メールアドレス: "
    email = $stdin.gets.to_s.strip
    password = $stdin.getpass("パスワード(12〜72文字): ")
    password_confirmation = $stdin.getpass("パスワード(確認): ")

    user = User.new(email:, password:, password_confirmation:)
    abort user.errors.full_messages.join("\n") unless user.save

    puts "アカウントを作りました: #{user.email}"
  end
end
