# 戦略の一覧、詳細、登録、直す API
class Api::StrategiesController < ApplicationController
  def index
    @strategies = current_user.strategies.active.order(:id)
    @usages = Strategy::Usage.index_by_strategy(@strategies)
  end

  def show
    @strategy = current_user.strategies.find(params[:id])
  end

  def create
    @strategy = current_user.strategies.build(strategy_params)

    if @strategy.save
      render :show, status: :created
    else
      render "api/shared/errors", locals: { record: @strategy }, status: :unprocessable_content
    end
  end

  # 送られた項目だけを変える(2台で別の項目を直しても、消し合わない)
  def update
    @strategy = current_user.strategies.find(params[:id])

    if @strategy.update(strategy_params)
      render :show
    else
      render "api/shared/errors", locals: { record: @strategy }, status: :unprocessable_content
    end
  end

  private

  def strategy_params
    params.expect(strategy: %i[name kind memo])
  end
end
