# メモから貼り付けた文を、グループのやりたいことにまとめて登録する API
class Api::TodoGroups::PastesController < ApplicationController
  def create
    todo_group = current_user.todo_groups.find(params[:todo_group_id])
    @paste = Todo::Paste.new(user: current_user, todo_group:, text: params[:text])

    if @paste.save
      render :show, status: :created
    else
      render "api/shared/errors", locals: { record: @paste }, status: :unprocessable_content
    end
  end
end
