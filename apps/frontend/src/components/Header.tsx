import logoUrl from '@/assets/logo.png'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import axios from 'axios'

export const Header: React.FC = () => {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark')
    }
    return false
  })
  const location = useLocation()
  
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
    setUserDropdownOpen(false)
  }, [location.pathname])

  const toggleDarkMode = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('givvly-theme', next ? 'dark' : 'light')
  }

  useEffect(() => {
    const saved = localStorage.getItem('givvly-theme')
    if (saved === 'dark') {
      document.documentElement.classList.add('dark')
      setDarkMode(true)
    }
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      setIsAuthenticated(true)
      try {
        const res = await axios.get('http://localhost:3333/api/v1/users/profile', {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000, // 1 minute
        })
        setUser(res.data.user)
      } catch (e) {
        // console.error('Header auth fetch error:', e)
        // If expired or invalid, don't force logout immediately unless it's a 401/403
      }
    } else {
      setIsAuthenticated(false)
      setUser(null)
    }
  }

  useEffect(() => {
    checkAuth()
    window.addEventListener('storage', checkAuth)
    window.addEventListener('auth-change', checkAuth)
    return () => {
      window.removeEventListener('storage', checkAuth)
      window.removeEventListener('auth-change', checkAuth)
    }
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

  const isActive = (path: string) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path)

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-navy-950/90 backdrop-blur-xl shadow-soft border-b border-slate-200/80 dark:border-navy-800/80'
          : 'bg-white/70 dark:bg-navy-950/70 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="relative">
              <img
                src={logoUrl}
                alt="GIVVLY"
                className="h-9 w-auto transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-[17px] font-bold text-navy-900 dark:text-white tracking-tight">
                GIVVLY
              </span>
              <span className="text-[10px] font-medium text-navy-500 dark:text-navy-400 tracking-widest uppercase">
                Crowdfunding
              </span>
            </div>
          </Link>

          {/* ── Desktop Navigation ── */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  isActive(link.to)
                    ? 'text-navy-900 dark:text-white'
                    : 'text-navy-500 hover:text-navy-900 dark:text-navy-400 dark:hover:text-white'
                }`}
              >
                {isActive(link.to) && (
                  <span className="absolute inset-0 bg-navy-100 dark:bg-navy-800 rounded-lg" />
                )}
                <span className="relative">{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* ── Desktop Actions ── */}
          <div className="hidden md:flex items-center gap-2">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              aria-label="Basculer le mode sombre"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-navy-500 hover:text-navy-900 hover:bg-navy-100 dark:text-navy-400 dark:hover:text-white dark:hover:bg-navy-800 transition-all duration-200"
            >
              {darkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800 transition-all focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-navy-900 to-navy-700 dark:from-gold-600 dark:to-gold-400 flex items-center justify-center text-white dark:text-navy-950 text-xs font-bold border border-slate-200 dark:border-navy-700 overflow-hidden">
                    {user?.profilePictureUrl ? (
                      <img src={user.profilePictureUrl.startsWith('http') || user.profilePictureUrl.startsWith('data:') ? user.profilePictureUrl : `http://localhost:3333${user.profilePictureUrl}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{((user?.firstName || '')[0] || '').toUpperCase() + ((user?.lastName || '')[0] || '').toUpperCase()}</span>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-navy-900 dark:text-white max-w-[100px] truncate">
                    {user?.firstName || 'Profil'}
                  </span>
                  <svg className="w-4 h-4 text-navy-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-xl py-2 z-50 animate-fade-in-up">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-navy-800">
                      <p className="text-xs font-semibold text-navy-400 dark:text-navy-500 uppercase tracking-wider">Connecté en tant que</p>
                      <p className="text-sm font-bold text-navy-900 dark:text-white truncate">{user?.firstName} {user?.lastName}</p>
                      <p className="text-xs text-navy-500 dark:text-navy-400 truncate">{user?.email}</p>
                    </div>
                    
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-navy-700 dark:text-navy-300 hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <span>📊</span> Tableau de bord
                    </Link>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-navy-700 dark:text-navy-300 hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <span>👤</span> Mon Profil
                    </Link>
                    
                    <div className="border-t border-slate-100 dark:border-navy-800 my-1"></div>
                    
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false)
                        handleLogout()
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left font-medium"
                    >
                      <span>🚪</span> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth/login"
                className="px-4 py-2 text-sm font-medium text-navy-600 hover:text-navy-900 dark:text-navy-300 dark:hover:text-white transition-colors rounded-lg hover:bg-navy-50 dark:hover:bg-navy-800"
              >
                Connexion
              </Link>
            )}

            <Link
              to="/campaigns/create"
              className="px-5 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:text-navy-900 dark:hover:bg-gold-400 rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
            >
              Créer une campagne
            </Link>
          </div>

          {/* ── Mobile Controls ── */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleDarkMode}
              aria-label="Mode sombre"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-navy-500 hover:bg-navy-100 dark:text-navy-400 dark:hover:bg-navy-800 transition-colors"
            >
              {darkMode ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu mobile"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-navy-600 hover:bg-navy-100 dark:text-navy-300 dark:hover:bg-navy-800 transition-colors"
            >
              {mobileMenuOpen ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Menu ── */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-950 animate-fade-in-down">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? 'bg-navy-100 text-navy-900 dark:bg-navy-800 dark:text-white'
                    : 'text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
            
            {isAuthenticated ? (
              <div className="pt-3 border-t border-slate-200 dark:border-navy-800 space-y-2">
                <div className="flex items-center gap-3 px-4 py-2">
                  <div className="w-10 h-10 rounded-full bg-navy-100 dark:bg-navy-800 flex items-center justify-center text-navy-700 dark:text-navy-300 text-sm font-bold overflow-hidden">
                    {user?.profilePictureUrl ? (
                      <img src={user.profilePictureUrl.startsWith('http') || user.profilePictureUrl.startsWith('data:') ? user.profilePictureUrl : `http://localhost:3333${user.profilePictureUrl}`} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{((user?.firstName || '')[0] || '').toUpperCase() + ((user?.lastName || '')[0] || '').toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-navy-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-navy-500 dark:text-navy-400">{user?.email}</p>
                  </div>
                </div>
                
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800 rounded-xl transition-colors"
                >
                  📊 Tableau de bord
                </Link>
                
                <Link
                  to="/dashboard"
                  search={{ tab: 'profile' }}
                  className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800 rounded-xl transition-colors"
                >
                  👤 Mon Profil
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors text-left"
                >
                  🚪 Déconnexion
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-200 dark:border-navy-800 space-y-2">
                <Link
                  to="/auth/login"
                  className="flex items-center justify-center px-4 py-3 text-sm font-medium text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800 rounded-xl transition-colors"
                >
                  Se connecter
                </Link>
                <Link
                  to="/campaigns/create"
                  className="flex items-center justify-center px-4 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:text-navy-900 rounded-xl transition-colors"
                >
                  Créer une campagne
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
