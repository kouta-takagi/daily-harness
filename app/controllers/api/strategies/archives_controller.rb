# 戦略をしまう API
class Api::Strategies::ArchivesController < ApplicationController
  def create
    @strategy = current_user.strategies.find(params[:strategy_id])
    @strategy.archive
    render "api/strategies/show"
  end
end
