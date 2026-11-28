import type { ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { SignOutButton } from '@/features/account'
import { cn } from '@/shared/ui/cn'
import { ROUTES } from './routes'

// 画面の枠。スマホは下のタブ、PC は左の帯で、画面を切り替える

function ReportIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true" className={className}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  )
}

function TodosIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true" className={className}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1.2" />
      <circle cx="4.5" cy="12" r="1.2" />
      <circle cx="4.5" cy="18" r="1.2" />
    </svg>
  )
}

function StrategiesIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

// 日報は、今日(/)と日付を指した日報(/daily_reports/…)のどちらでも選んだ状態にする
type NavItem = { to: string; label: string; icon: (props: { className?: string }) => ReactNode; end: boolean; alsoActiveUnder?: string }

const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.home, label: '日報', icon: ReportIcon, end: true, alsoActiveUnder: '/daily_reports/' },
  { to: ROUTES.todos, label: 'やりたいこと', icon: TodosIcon, end: false },
  { to: ROUTES.strategies, label: '戦略', icon: StrategiesIcon, end: false },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="stroke-highlight" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M5 19L19 5" />
          <path d="M9 19h10" />
        </svg>
      </span>
      <span className="text-base font-bold">daily-harness</span>
    </div>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const activeUnder = (prefix: string | undefined) => prefix !== undefined && pathname.startsWith(prefix)

  return (
    <div className="min-h-svh md:flex">
      <aside className="hidden w-[220px] shrink-0 flex-col gap-7 border-r bg-card px-4 py-6 md:sticky md:top-0 md:flex md:h-svh">
        <Logo />
        <nav aria-label="メイン" className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, alsoActiveUnder }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm no-underline',
                  (isActive || activeUnder(alsoActiveUnder)) ? 'bg-accent font-bold text-foreground' : 'text-muted-foreground hover:bg-background',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn('size-[18px]', (isActive || activeUnder(alsoActiveUnder)) ? 'stroke-link' : 'stroke-muted-foreground')} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <SignOutButton />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex justify-end px-4 pt-3 md:hidden">
          <SignOutButton size="sm" />
        </div>
        <main className="mx-auto w-full max-w-[920px] px-4 pt-2 pb-28 md:px-8 md:pt-7 md:pb-16">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="メイン"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, alsoActiveUnder }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex h-16 flex-col items-center justify-center gap-1 text-[11px] no-underline',
                (isActive || activeUnder(alsoActiveUnder)) ? 'font-bold text-foreground' : 'text-muted-foreground',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('size-[22px]', (isActive || activeUnder(alsoActiveUnder)) ? 'stroke-link' : 'stroke-muted-foreground')} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
