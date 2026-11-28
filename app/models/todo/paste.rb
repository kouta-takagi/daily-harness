# メモから貼り付けた文を、1行1件のやりたいことにまとめて登録する
class Todo::Paste
  include ActiveModel::Model

  MAX_LINES = 200

  attr_reader :count

  validate :some_line_present
  validate :lines_within_limit
  validate :every_line_valid, if: -> { errors.empty? }

  def initialize(user:, todo_group:, text:)
    @user = user
    @todo_group = todo_group
    @text = text.to_s
  end

  # 1行でも保存できなければ、1件も残さない
  def save
    return false unless valid?

    Todo.transaction { todos.each(&:save!) }
    @count = todos.size
    true
  end

  private

  # 行の番号は、空の行も数えた、貼り付けた文の何行目か
  def numbered_lines
    @numbered_lines ||= @text.lines(chomp: true).each_with_index.filter_map do |line, index|
      [ line, index + 1 ] unless line.match?(/\A[[:space:]]*\z/)
    end
  end

  def todos
    @todos ||= numbered_lines.map { |line, _| Todo.new(user: @user, todo_group: @todo_group, name: line) }
  end

  def every_line_valid
    todos.zip(numbered_lines).each do |todo, (_, number)|
      todo.errors.full_messages.each { errors.add(:base, "#{number}行目: #{it}") } if todo.invalid?
    end
  end

  def some_line_present
    errors.add(:base, "貼り付ける文を入力してください") if numbered_lines.empty?
  end

  def lines_within_limit
    errors.add(:base, "一度に貼り付けられるのは#{MAX_LINES}行までです") if numbered_lines.size > MAX_LINES
  end
end
