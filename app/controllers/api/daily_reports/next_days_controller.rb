# 「明日の計画を書く」の API。表示中の日の戦略を次の日へ写し、次の日の日報を返す
class Api::DailyReports::NextDaysController < ApplicationController
  include DailyReportScoped

  def create
    daily_report = current_user.daily_reports.find_or_initialize_by(date: daily_report_date)
    render_daily_report daily_report.carry_strategies_over
  end
end
