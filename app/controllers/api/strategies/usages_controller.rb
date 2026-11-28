# 戦略を日報で使った記録(要約と、評価がある日ごとの評価と感想)を返す API。しまった戦略の記録も返す
class Api::Strategies::UsagesController < ApplicationController
  def show
    @strategy = current_user.strategies.find(params[:strategy_id])
  end
end
