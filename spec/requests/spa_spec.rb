require "rails_helper"

RSpec.describe "画面の土台", type: :request do
  describe "GET /" do
    it "React を描く場所を持つ HTML を返す" do
      get "/"

      expect(response).to have_http_status(:ok)
      expect(response.body).to include('<div id="root"></div>')
    end
  end

  describe "GET /<画面の URL>" do
    it "React の画面の URL を開き直しても、画面の土台を返す" do
      get "/wants/1"

      expect(response).to have_http_status(:ok)
      expect(response.body).to include('<div id="root"></div>')
    end
  end

  describe "GET /apiary" do
    it "/api で始まるだけの画面の URL は、画面の土台を返す" do
      get "/apiary"

      expect(response).to have_http_status(:ok)
      expect(response.body).to include('<div id="root"></div>')
    end
  end

  describe "GET /<拡張子の付いた道>" do
    it "script の要求には、画面の土台を返さず、404 にする" do
      # ブラウザが script を取りに行くときと同じく、どの形でも受ける要求にする
      get "/vite/assets/missing.js", headers: { "Accept" => "*/*" }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /api/<道>" do
    it "画面の土台を返さず、404 にする" do
      get "/api/unknown"

      expect(response).to have_http_status(:not_found)
    end
  end
end
