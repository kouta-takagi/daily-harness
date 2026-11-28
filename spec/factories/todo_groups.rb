FactoryBot.define do
  factory :todo_group do
    user
    sequence(:name) { |n| "グループ#{n}" }
  end
end
