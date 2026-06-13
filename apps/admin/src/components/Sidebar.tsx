import { NavLink } from 'react-router-dom'
import {
  CheckSquare,
  DollarSign,
  FolderKanban,
  Flag,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Settings,
  Users,
  X,
  BarChart3,
  Crown,
} from 'lucide-react'
import { clsx } from 'clsx'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/users', icon: Users, label: 'Utilisateurs' },
  { to: '/premium-users', icon: Crown, label: 'Premium Users' },
  { to: '/campaigns', icon: FolderKanban, label: 'Campagnes' },
  { to: '/donations', icon: DollarSign, label: 'Dons' },
  { to: '/kyc', icon: CheckSquare, label: 'Vérifications KYC' },
  { to: '/reports', icon: Flag, label: 'Signalements' },
  { to: '/analytics', icon: BarChart3, label: 'Analytique' },
  { to: '/settings', icon: Settings, label: 'Paramètres' },
]

export default function Sidebar({ open, onClose }: SidebarProps) {
  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    window.location.reload()
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-72 transform border-r border-white/10 bg-admin-sidebar text-white shadow-[18px_0_50px_rgba(7,17,31,0.35)] transition-transform duration-200 ease-out lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-5 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 shadow-lg shadow-primary-900/25">
                  <span className="text-lg font-black text-white">G</span>
                </div>
                <div>
                  <p className="text-lg font-bold tracking-wide text-white">GIVVLY</p>
                  <p className="text-xs text-slate-300">Admin Console</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
                aria-label="Fermer le menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-500/20 text-primary-200">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Accès sécurisé</p>
                  <p className="text-xs text-slate-300">Supervision premium GIVVLY</p>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    'admin-sidebar-link',
                    isActive ? 'admin-sidebar-link-active' : 'admin-sidebar-link-inactive',
                  )
                }
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-white/10 p-4">
            <button
              onClick={handleLogout}
              className="admin-sidebar-link w-full justify-start text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-100"
            >
              <LogOut size={18} />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
