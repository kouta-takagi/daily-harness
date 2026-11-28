# やりたいことを選んだ日報の項目(日報での記録)を返す API。しまったやりたいことの記録も返す
class Api::Todos::DailyReportTodosController < ApplicationController
  def index
    @daily_report_todos = current_user.todos.find(params[:todo_id])
      .daily_report_todos.joins(:daily_report).preload(:daily_report).order(daily_reports: { date: :desc })
  end
end
