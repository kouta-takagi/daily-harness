# やりたいことの一覧、詳細、登録、直す API
class Api::TodosController < ApplicationController
  def index
    @todos = current_user.todos.active.not_completed.order(:id)
  end

  def show
    @todo = current_user.todos.find(params[:id])
  end

  def create
    @todo = current_user.todos.build(todo_params)

    if @todo.save
      render :show, status: :created
    else
      render "api/shared/errors", locals: { record: @todo }, status: :unprocessable_content
    end
  end

  # 送られた項目だけを変える(2台で別の項目を直しても、消し合わない)
  def update
    @todo = current_user.todos.find(params[:id])

    if @todo.update(todo_params)
      render :show
    else
      render "api/shared/errors", locals: { record: @todo }, status: :unprocessable_content
    end
  end

  private

  def todo_params
    params.expect(todo: %i[name todo_group_id routine])
  end
end
