require "rails_helper"

RSpec.describe "CSP", type: :request do
  let(:user) { create(:user) }
  let(:style_src) do
    response.headers["Content-Security-Policy"].split(";").map(&:strip).find { it.start_with?("style-src") }
  end

  # sonner は nonce を受けずに style を差し込むので、その CSS のハッシュを許している。
  # 版を上げて CSS が変わったら、ここで気づく
  let(:sonner_style_hash) do
    source = Rails.root.join("node_modules/sonner/dist/index.mjs").read
    css = JSON.parse(%("#{source[/__insertCSS\("((?:[^"\\]|\\.)*)"\);/, 1]}"))
    "'sha256-#{Digest::SHA256.base64digest(css)}'"
  end

  before do
    sign_in user
    get "/"
  end

  it "sonner が差し込む CSS のハッシュを、style-src で許す" do
    expect(style_src.split).to include(sonner_style_hash)
  end

  it "sonner が中身を入れる前の、空の style のハッシュを許す" do
    expect(style_src.split).to include("'sha256-#{Digest::SHA256.base64digest("")}'")
  end

  it "style-src で、ハッシュの無い style の直書きを許さない" do
    expect(style_src.split).not_to include("'unsafe-inline'")
  end
end
