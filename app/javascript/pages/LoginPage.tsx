import { SignInForm } from '@/features/account'

export function LoginPage() {
  return (
    <main className="flex min-h-svh items-start justify-center px-4 pt-16 pb-10 md:items-center md:pt-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex items-center justify-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="stroke-highlight" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M5 19L19 5" />
              <path d="M9 19h10" />
            </svg>
          </span>
          <span className="text-lg font-bold">daily-harness</span>
        </div>
        <section className="flex flex-col gap-6 rounded-2xl border bg-card p-6">
          <h1 className="text-2xl font-bold">ログイン</h1>
          <SignInForm />
        </section>
      </div>
    </main>
  )
}
