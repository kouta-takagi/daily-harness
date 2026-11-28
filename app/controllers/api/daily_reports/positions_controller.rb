# その他の並びを、隣の行と入れ替える API
class Api::DailyReports::PositionsController < ApplicationController
  include DailyReportScoped

  def update
    daily_report = find_daily_report
    daily_report.daily_report_todos.other.find(params[:todo_id]).move(params.require(:direction))
    render_daily_report daily_report
  end
end
