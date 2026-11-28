# グループの一覧、追加、名前の変更の API
class Api::TodoGroupsController < ApplicationController
  def index
    @todo_groups = current_user.todo_groups.order(:id)
  end

  def create
    @todo_group = current_user.todo_groups.build(todo_group_params)

    if @todo_group.save
      render :show, status: :created
    else
      render "api/shared/errors", locals: { record: @todo_group }, status: :unprocessable_content
    end
  end

  def update
    @todo_group = current_user.todo_groups.find(params[:id])

    if @todo_group.update(todo_group_params)
      render :show
    else
      render "api/shared/errors", locals: { record: @todo_group }, status: :unprocessable_content
    end
  end

  private

  def todo_group_params
    params.expect(todo_group: [ :name ])
  end
end
