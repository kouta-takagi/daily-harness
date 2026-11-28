import { SignOutButton } from '@/features/account'

export function HomePage() {
  return (
    <main className="mx-auto max-w-screen-md px-4 py-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-bold">daily-harness</h1>
        {/* 仮置き。本当の置き場所は、画面の枠を作る issue で決める */}
        <SignOutButton />
      </div>
    </main>
  )
}
