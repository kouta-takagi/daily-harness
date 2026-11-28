# 日報を開く、日記と感謝を書く API。日報の無い日も、作らずに空の日報を返す
class Api::DailyReportsController < ApplicationController
  include DailyReportScoped

  # 週の帯の点のために、期間の中で日報がある日付を返す
  def index
    from = parse_date(params[:from])
    to = parse_date(params[:to])
    return head :bad_request if from.nil? || to.nil?

    @daily_reports = current_user.daily_reports.where(date: from..to).order(:date)
  end

  def show
    render_daily_report current_user.daily_reports.find_or_initialize_by(date: daily_report_date)
  end

  # 送られた項目だけを変える(2台で日記と感謝を別々に直しても、消し合わない)
  def update
    render_daily_report current_user.daily_reports.write(daily_report_date) { it.update!(daily_report_params) }
  end

  private

  def daily_report_params
    params.expect(daily_report: %i[diary gratitude])
  end
end
