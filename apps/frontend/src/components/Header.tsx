import logoUrl from '@/assets/logo.png'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import axios from 'axios'

export const Header: React.FC = () => {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const [isAuth, setIsAuth] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMobileOpen(false); setDropdownOpen(false) }, [location.pathname])

  const checkAuth = async () => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      setIsAuth(true)
      try {
        const res = await axios.get('http://localhost:3333/api/v1/users/profile', {
          headers: { Authorization: `Bearer ${token}` }, timeout: 5000,
        })
        setUser(res.data.user)
      } catch {}
    } else { setIsAuth(false); setUser(null) }
  }

  useEffect(() => {
    checkAuth()
    window.addEventListener('storage', checkAuth)
    window.addEventListener('auth-change', checkAuth)
    return () => { window.removeEventListener('storage', checkAuth); window.removeEventListener('auth-change', checkAuth) }
  }, [location.pathname])

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    window.dispatchEvent(new Event('auth-change'))
    navigate({ to: '/' })
  }

  const navLinks = [
    { to: '/', label: 'Accueil' },
    { to: '/campaigns', label: 'Campagnes' },
    { to: '/about', label: 'À propos' },
    { to: '/contact', label: 'Contact' },
  ]
  const isActive = (path: string) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
  const initials = ((user?.firstName || '')[0] || '') + ((user?.lastName || '')[0] || '')

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${
      scrolled
        ? 'bg-white/95 backdrop-blur-xl shadow-[0_2px_20px_rgba(0,0,0,0.08)] border-b border-slate-100'
        : 'bg-white/80 backdrop-blur-md border-b border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <img src={logoUrl} alt="Givvly" className="h-10 w-auto transition-transform duration-300 group-hover:scale-105" />
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-[17px] font-black text-brand tracking-tight">Givvly</span>
              <span className="text-[9px] font-semibold text-slate-400 tracking-[0.2em] uppercase">
                Donner · Soutenir
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to}
                className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isActive(link.to) && (
                  <span className="absolute inset-0 bg-brand rounded-xl" />
                )}
                <span className="relative">{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            {isAuth ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-violet-200 hover:bg-violet-50/50 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                    {user?.profilePictureUrl ? (
                      <img src={user.profilePictureUrl.startsWith('http') ? user.profilePictureUrl : `http://localhost:3333${user.profilePictureUrl}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{initials.toUpperCase() || 'U'}</span>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 max-w-[90px] truncate">
                    {user?.firstName || 'Profil'}
                  </span>
                  <svg className={`w-4 h-4 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-100 shadow-xl py-2 z-50 animate-fade-in-up">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Connecté en tant que</p>
                      <p className="text-sm font-bold text-slate-800 truncate mt-0.5">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <Link to="/dashboard" onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition-colors">
                      <span className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600 text-xs">📊</span>
                      Tableau de bord
                    </Link>
                    <Link to="/profile" onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition-colors">
                      <span className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 text-xs">👤</span>
                      Mon Profil
                    </Link>
                    <div className="border-t border-slate-100 my-1" />
                    <button onClick={() => { setDropdownOpen(false); handleLogout() }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left">
                      <span className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center text-red-500 text-xs">🚪</span>
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/auth/login"
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                Connexion
              </Link>
            )}

            <Link to="/campaigns/create" className="btn-brand text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Créer une campagne
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-lg animate-fade-in-down">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive(link.to)
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {isAuth ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-2.5 bg-violet-50 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                      {user?.profilePictureUrl ? (
                        <img src={user.profilePictureUrl.startsWith('http') ? user.profilePictureUrl : `http://localhost:3333${user.profilePictureUrl}`} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span>{initials.toUpperCase() || 'U'}</span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs text-slate-500">{user?.email}</p>
                    </div>
                  </div>
                  <Link to="/dashboard" className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl">📊 Tableau de bord</Link>
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl">👤 Mon profil</Link>
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl text-left">🚪 Déconnexion</button>
                </>
              ) : (
                <>
                  <Link to="/auth/login" className="flex items-center justify-center px-4 py-3 text-sm font-semibold text-slate-700 border border-slate-200 hover:border-violet-300 hover:bg-violet-50 rounded-xl transition-all">
                    Se connecter
                  </Link>
                  <Link to="/campaigns/create" className="flex items-center justify-center px-4 py-3 text-sm font-semibold text-white bg-brand rounded-xl">
                    Créer une campagne
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
