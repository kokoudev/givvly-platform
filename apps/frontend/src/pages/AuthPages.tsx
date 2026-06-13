import { useState } from 'react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import axios from 'axios'
import { signInWithGoogle } from '../lib/firebase'

const API_URL = 'http://localhost:3333/api/v1'

export const AuthPages = {
  LoginPage: function LoginPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()
    const search = useSearch({ from: '/auth/login' })

    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)
      setError('')

      const email = (e.target as HTMLFormElement).email.value
      const password = (e.target as HTMLFormElement).password.value

      try {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password })
        localStorage.setItem('auth_token', response.data.token)
        
        // Use redirect parameter if present, otherwise go to dashboard
        const redirectPath = (search as any)?.redirect || '/dashboard'
        navigate({ to: redirectPath })
      } catch (err: any) {
        setError(err.response?.data?.message || 'Échec de la connexion')
      } finally {
        setLoading(false)
      }
    }

    const handleSocialLogin = async () => {
      setLoading(true)
      setError('')

      try {
        const googleResult = await signInWithGoogle()
        
        // Send ID token and details to backend
        const response = await axios.post(`${API_URL}/auth/login-google`, {
          idToken: googleResult.idToken,
          email: googleResult.email,
          displayName: googleResult.displayName,
          photoURL: googleResult.photoURL
        })
        
        localStorage.setItem('auth_token', response.data.token)
        window.dispatchEvent(new Event('auth-change'))
        
        // Use redirect parameter if present, otherwise go to dashboard
        const redirectPath = (search as any)?.redirect || '/dashboard'
        navigate({ to: redirectPath })
      } catch (err: any) {
        setError(err.response?.data?.message || 'Échec de la connexion Google')
      } finally {
        setLoading(false)
      }
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center py-12 px-4">
        <div className="absolute inset-0 bg-dot-pattern opacity-20 pointer-events-none" />
        <div className="relative w-full max-w-md animate-fade-in-up">
          {/* Card */}
          <div className="bg-white dark:bg-navy-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-navy-700 overflow-hidden">
            {/* Top accent */}
            <div className="h-1.5 bg-gradient-to-r from-navy-600 via-gold-500 to-navy-600" />

            <div className="p-8 sm:p-10">
              {/* Logo */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 mb-4">
                  <span className="text-2xl font-bold text-navy-900 dark:text-white">GIVVLY</span>
                </div>
                <h1 className="text-2xl font-bold text-navy-900 dark:text-white mb-1">Bon retour ! 👋</h1>
                <p className="text-sm text-navy-500 dark:text-navy-400">Connectez-vous à votre espace</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              <form className="space-y-5" onSubmit={handleLogin}>
                <div>
                  <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-2">
                    Adresse email
                  </label>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="vous@exemple.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all text-sm"
                    required
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300">
                      Mot de passe
                    </label>
                    <Link
                      to="/auth/forgot-password"
                      className="text-xs text-gold-600 dark:text-gold-400 hover:text-gold-500 font-medium"
                    >
                      Mot de passe oublié ?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all text-sm pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600 dark:text-navy-500 dark:hover:text-navy-300 focus:outline-none"
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-400 text-white dark:text-navy-900 font-bold rounded-xl transition-all duration-200 shadow-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-navy-700" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white dark:bg-navy-800 text-navy-400 dark:text-navy-500">ou continuer avec</span>
                </div>
              </div>

              {/* Social buttons */}
              <button
                type="button"
                onClick={handleSocialLogin}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-navy-600 rounded-xl hover:bg-slate-50 dark:hover:bg-navy-700 transition-colors text-sm font-medium text-navy-700 dark:text-navy-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                {loading ? 'Connexion avec Google...' : 'Continuer avec Google'}
              </button>

              <p className="text-center text-sm text-navy-500 dark:text-navy-400 mt-6">
                Pas encore de compte ?{' '}
                <Link to="/auth/register" className="text-gold-600 dark:text-gold-400 hover:text-gold-500 font-bold">
                  S'inscrire gratuitement
                </Link>
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-navy-400 mt-6">
            En vous connectant, vous acceptez nos{' '}
            <a href="#" className="underline hover:text-navy-300">CGU</a> et notre{' '}
            <a href="#" className="underline hover:text-navy-300">politique de confidentialité</a>
          </p>
        </div>
      </div>
    )
  },

  RegisterPage: function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)
      setError('')

      const form = e.target as HTMLFormElement
      const firstName = form.firstName.value
      const lastName = form.lastName.value
      const email = form.email.value
      const phone = form.phone.value
      const password = form.password.value
      const countryCode = form.countryCode.value

      try {
        const response = await axios.post(`${API_URL}/auth/register`, {
          firstName,
          lastName,
          email,
          phone,
          password,
          countryCode
        })
        localStorage.setItem('auth_token', response.data.token)
        window.dispatchEvent(new Event('auth-change'))
        navigate({ to: '/dashboard' })
      } catch (err: any) {
        setError(err.response?.data?.message || "Échec de l'inscription")
      } finally {
        setLoading(false)
      }
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center py-12 px-4">
        <div className="absolute inset-0 bg-dot-pattern opacity-20 pointer-events-none" />
        <div className="relative w-full max-w-md animate-fade-in-up">
          <div className="bg-white dark:bg-navy-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-navy-700 overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-navy-600 via-gold-500 to-navy-600" />
            <div className="p-8 sm:p-10">
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-navy-900 dark:text-white mb-1">Créez votre compte 🚀</h1>
                <p className="text-sm text-navy-500 dark:text-navy-400">Rejoignez la communauté GIVVLY</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              <form className="space-y-4" onSubmit={handleRegister}>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Prénom', name: 'firstName', placeholder: 'Jean', type: 'text', auto: 'given-name' },
                    { label: 'Nom', name: 'lastName', placeholder: 'Dupont', type: 'text', auto: 'family-name' },
                  ].map((f) => (
                    <div key={f.name}>
                      <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-1.5">{f.label}</label>
                      <input
                        name={f.name}
                        type={f.type}
                        autoComplete={f.auto}
                        placeholder={f.placeholder}
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all text-sm"
                        required
                      />
                    </div>
                  ))}
                </div>

                {[
                  { label: 'Email', name: 'email', type: 'email', placeholder: 'vous@exemple.com', auto: 'email' },
                  { label: 'Téléphone (Mobile Money)', name: 'phone', type: 'tel', placeholder: '+221 77 000 00 00', auto: 'tel' },
                  { label: 'Mot de passe', name: 'password', type: 'password', placeholder: '••••••••', auto: 'new-password' },
                ].map((field) => {
                  const isPassword = field.label === 'Mot de passe'
                  return (
                    <div key={field.label}>
                      <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-1.5">{field.label}</label>
                      <div className="relative">
                        <input
                          name={field.name}
                          type={isPassword ? (showPassword ? 'text' : 'password') : field.type}
                          autoComplete={field.auto}
                          placeholder={field.placeholder}
                          className={`w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all text-sm ${isPassword ? 'pr-10' : ''}`}
                          required
                        />
                        {isPassword && (
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600 dark:text-navy-500 dark:hover:text-navy-300 focus:outline-none"
                          >
                            {showPassword ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}

                <div>
                  <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-1.5">Pays</label>
                  <select name="countryCode" className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all text-sm" required>
                    <option value="">Sélectionner votre pays</option>
                    <option value="SN">🇸🇳 Sénégal</option>
                    <option value="CI">🇨🇮 Côte d'Ivoire</option>
                    <option value="BF">🇧🇫 Burkina Faso</option>
                    <option value="ML">🇲🇱 Mali</option>
                    <option value="GN">🇬🇳 Guinée</option>
                    <option value="TG">🇹🇬 Togo</option>
                    <option value="BJ">🇧🇯 Bénin</option>
                    <option value="CM">🇨🇲 Cameroun</option>
                    <option value="FR">🇫🇷 France</option>
                    <option value="OTHER">🌍 Autre</option>
                  </select>
                </div>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" className="mt-0.5 w-4 h-4 accent-gold-500 rounded" required />
                  <span className="text-xs text-navy-500 dark:text-navy-400 leading-relaxed">
                    J'accepte les <a href="#" className="text-gold-600 dark:text-gold-400 hover:underline font-medium">conditions d'utilisation</a> et la <a href="#" className="text-gold-600 dark:text-gold-400 hover:underline font-medium">politique de confidentialité</a>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gold-500 hover:bg-gold-400 text-navy-900 font-bold rounded-xl transition-all duration-200 shadow-lg text-sm mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Inscription...' : 'Créer mon compte gratuitement →'}
                </button>
              </form>

              <p className="text-center text-sm text-navy-500 dark:text-navy-400 mt-6">
                Déjà membre ?{' '}
                <Link to="/auth/login" className="text-gold-600 dark:text-gold-400 hover:text-gold-500 font-bold">
                  Se connecter
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }
}
