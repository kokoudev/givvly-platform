import { Bell, Menu, Search, Sparkles, UserCircle2 } from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-admin-border bg-admin-surface/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onMenuClick}
            className="admin-button-secondary lg:hidden px-3 py-2"
            aria-label="Ouvrir le menu"
          >
            <Menu size={18} />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-bold text-admin-text sm:text-xl">
                Panneau d’administration
              </h1>
              <span className="admin-chip-accent hidden sm:inline-flex">
                <Sparkles size={12} className="mr-1" />
                Premium
              </span>
            </div>
            <p className="mt-1 hidden text-sm text-admin-muted md:block">
              Supervision, modération et confiance pour la plateforme GIVVLY
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="relative hidden lg:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-admin-muted" size={16} />
            <input
              type="search"
              placeholder="Rechercher un utilisateur, une campagne..."
              className="w-80 rounded-xl border border-admin-border bg-white py-2.5 pl-10 pr-4 text-sm text-admin-text outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </label>

          <button className="relative admin-button-secondary px-3 py-2" aria-label="Notifications">
            <Bell size={18} className="text-admin-muted" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent-500" />
          </button>

          <div className="flex items-center gap-3 rounded-2xl border border-admin-border bg-white px-3 py-2 shadow-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 text-primary-700">
              <UserCircle2 size={20} />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-admin-text">Admin GIVVLY</p>
              <p className="text-xs text-admin-muted">Super administrateur</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
