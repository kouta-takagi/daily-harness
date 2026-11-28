FactoryBot.define do
  factory :todo do
    user
    todo_group { association :todo_group, user: }
    sequence(:name) { |n| "やりたいこと#{n}" }

    trait :archived do
      archived_at { Time.current }
    end
  end
end
