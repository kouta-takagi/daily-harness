FactoryBot.define do
  factory :strategy do
    user
    sequence(:name) { |n| "戦略#{n}" }
    kind { :laser }

    trait :archived do
      archived_at { Time.current }
    end
  end
end
