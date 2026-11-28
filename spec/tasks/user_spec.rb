require "rails_helper"
require "rake"

RSpec.describe "user:create", type: :task do
  # 端末の代わりに、打つ文字を順に返す入力。画面に出る読み方(gets)で読めるのは、メールアドレスの1行だけにする
  let(:terminal_input) do
    Class.new do
      def initialize(tty:, lines:)
        @tty = tty
        @lines = lines.dup
        @gets_count = 0
      end

      def tty? = @tty

      def gets
        @gets_count += 1
        raise "パスワードを画面に出る読み方で読んだ" if @gets_count > 1

        "#{@lines.shift}\n"
      end

      def getpass(_prompt) = @lines.shift
    end
  end

  before(:all) { Rails.application.load_tasks if Rake::Task.tasks.empty? }

  def run_task(input)
    $stdin = input
    Rake::Task["user:create"].reenable
    Rake::Task["user:create"].invoke
  ensure
    $stdin = STDIN
  end

  context "メールアドレスと、同じパスワードを2回打ったとき" do
    it "アカウントを作る" do
      input = terminal_input.new(tty: true, lines: [ "me@example.com", "correct-horse-battery", "correct-horse-battery" ])

      expect { run_task(input) }.to output(/me@example.com/).to_stdout
      expect(User.find_by(email: "me@example.com").valid_password?("correct-horse-battery")).to be(true)
    end
  end

  context "2回のパスワードが違うとき" do
    it "アカウントを作らずに止まる" do
      input = terminal_input.new(tty: true, lines: [ "me@example.com", "correct-horse-battery", "correct-horse-batterx" ])

      expect { run_task(input) }.to raise_error(SystemExit).and output(/一致しません/).to_stderr
      expect(User.exists?(email: "me@example.com")).to be(false)
    end
  end

  context "パスワードが11文字のとき" do
    it "アカウントを作らずに止まる" do
      input = terminal_input.new(tty: true, lines: [ "me@example.com", "a" * 11, "a" * 11 ])

      expect { run_task(input) }.to raise_error(SystemExit).and output(/12文字以上/).to_stderr
      expect(User.exists?(email: "me@example.com")).to be(false)
    end
  end

  context "端末につながっていないとき" do
    it "パスワードを聞かずに止まる" do
      input = terminal_input.new(tty: false, lines: [])

      expect { run_task(input) }.to raise_error(SystemExit).and output(/端末/).to_stderr
    end
  end
end
