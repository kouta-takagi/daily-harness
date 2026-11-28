# 完了したやりたいことを、最後に「やった」になった日と一緒に返す API
class Api::CompletedTodosController < ApplicationController
  def index
    @todos = current_user.todos.active.completed.with_last_done_on.order(last_done_on: :desc, id: :desc)
  end
end
