# 日報で使う戦略を足す、直す、外す API。どれも日報全体を返す
class Api::DailyReports::StrategiesController < ApplicationController
  include DailyReportScoped

  def create
    daily_report = current_user.daily_reports.write(daily_report_date) do
      it.daily_report_strategies.create!(new_item_params)
    end
    render_daily_report daily_report, status: :created
  end

  # 送られた項目だけを変える(2台で評価と感想を別々に直しても、消し合わない)
  def update
    daily_report = find_daily_report
    daily_report.daily_report_strategies.find(params[:id]).update!(item_params)
    render_daily_report daily_report
  end

  def destroy
    daily_report = find_daily_report
    daily_report.daily_report_strategies.find(params[:id]).destroy!
    render_daily_report daily_report
  end

  private

  def new_item_params
    params.expect(daily_report_strategy: %i[strategy_id])
  end

  def item_params
    params.expect(daily_report_strategy: %i[rating impression])
  end
end
