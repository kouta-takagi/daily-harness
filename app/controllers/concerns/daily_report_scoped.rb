# 日付で指す日報を扱う controller の共通の部品。日報は id ではなく日付(YYYY-MM-DD)で指す
module DailyReportScoped
  extend ActiveSupport::Concern

  DATE_FORMAT = /\A\d{4}-\d{2}-\d{2}\z/

  included do
    rescue_from ActiveRecord::RecordInvalid do |error|
      render "api/shared/errors", locals: { record: error.record }, status: :unprocessable_content
    end

    # 2台から同じ物をほぼ同時に足すと、検証をすり抜けて一意の索引で止まる。古い画面から足した時と同じ 422 にする
    rescue_from ActiveRecord::RecordNotUnique do
      render json: { errors: [ "この日報にすでに入っています" ] }, status: :unprocessable_content
    end
  end

  private

  # 形のおかしい日付と、無い日付(2026-13-40 など)は、無い日報として 404 にする
  def daily_report_date
    parse_date(params[:daily_report_date] || params[:date]) || raise(ActiveRecord::RecordNotFound)
  end

  # YYYY-MM-DD の形だけを日付として読む(2026-11 のような、ISO 8601 の略した形を通さない)
  def parse_date(value)
    Date.iso8601(value) if value.to_s.match?(DATE_FORMAT)
  rescue Date::Error
    nil
  end

  def find_daily_report
    current_user.daily_reports.find_by!(date: daily_report_date)
  end

  def render_daily_report(daily_report, status: :ok)
    @daily_report = daily_report
    render "api/daily_reports/show", status:
  end
end
