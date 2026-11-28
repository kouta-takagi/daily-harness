# やりたいことをしまう API
class Api::Todos::ArchivesController < ApplicationController
  def create
    @todo = current_user.todos.find(params[:todo_id])
    @todo.archive
    render "api/todos/show"
  end
end
