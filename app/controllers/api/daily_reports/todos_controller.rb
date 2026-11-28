# 日報の項目を足す、直す、外す API。どれも日報全体を返す
class Api::DailyReports::TodosController < ApplicationController
  include DailyReportScoped

  def create
    daily_report = current_user.daily_reports.write(daily_report_date) { it.add_todo!(**new_item_params) }
    render_daily_report daily_report, status: :created
  end

  # 送られた項目だけを変える(2台で結果とメモを別々に直しても、消し合わない)
  def update
    daily_report = find_daily_report
    daily_report.daily_report_todos.find(params[:id]).update!(item_params)
    render_daily_report daily_report
  end

  def destroy
    daily_report = find_daily_report
    daily_report.daily_report_todos.find(params[:id]).destroy!
    render_daily_report daily_report
  end

  private

  def new_item_params
    params.expect(daily_report_todo: %i[todo_id kind])
  end

  def item_params
    params.expect(daily_report_todo: %i[result memo])
  end
end
