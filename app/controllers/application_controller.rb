class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  # 門番は全部の controller に掛け、外すときは controller ごとに書く(付け忘れても、開く側に倒れないようにする)
  before_action :authenticate_user!
end
