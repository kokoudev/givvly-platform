import { useState, useEffect } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Clock, Eye, EyeOff } from 'lucide-react'
import axios from 'axios'
import logoUrl from '@/assets/logo.png'

const API_URL = 'http://localhost:3333/api/v1'

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState<'method' | 'otp' | 'password'>('method')
  const [method, setMethod] = useState<'email' | 'phone' | 'name' | null>(null)
  const [identifier, setIdentifier] = useState('')
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState({ new: false, confirm: false })
  const [otpExpiry, setOtpExpiry] = useState<number | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // OTP countdown timer
  useEffect(() => {
    if (!otpExpiry) return

    const interval = setInterval(() => {
      setOtpExpiry(prev => {
        if (prev && prev <= 1) {
          clearInterval(interval)
          return 0
        }
        return (prev ?? 0) - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [otpExpiry])

  const validatePassword = (password: string): boolean => {
    const minLength = 12
    const hasUppercase = /[A-Z]/.test(password)
    const hasLowercase = /[a-z]/.test(password)
    const hasNumber = /\d/.test(password)
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)

    return (
      password.length >= minLength &&
      hasUppercase &&
      hasLowercase &&
      hasNumber &&
      hasSpecialChar
    )
  }

  const handleSelectMethod = (selectedMethod: 'email' | 'phone' | 'name') => {
    setMethod(selectedMethod)
    setIdentifier('')
    setError('')
  }

  const handleInitiateReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!method || !identifier) {
      setError('Veuillez sélectionner une méthode et entrer l\'information')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await axios.post(`${API_URL}/password/reset/initiate`, {
        identifier,
        method,
      })

      setSuccess(response.data.message)
      setOtpExpiry(600) // 10 minutes
      setStep('otp')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) {
      setError('Veuillez entrer un code à 6 chiffres')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await axios.post(`${API_URL}/password/reset/verify`, {
        identifier,
        otp,
      })

      setResetToken(response.data.resetToken)
      setSuccess('Code vérifié avec succès')
      setOtpExpiry(null)
      setStep('password')
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Code invalide'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validatePassword(newPassword)) {
      setError('Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et caractère spécial')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    if (!resetToken) {
      setError('Token de réinitialisation manquant')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await axios.post(`${API_URL}/password/reset/confirm`, {
        token: resetToken,
        newPassword,
        confirmNewPassword: confirmPassword,
      })

      setSuccess('Mot de passe réinitialisé avec succès !')
      setTimeout(() => navigate({ to: '/auth/login' }), 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const formatOtpTime = (seconds: number | null) => {
    if (!seconds) return ''
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link to="/" className="flex justify-center mb-6">
          <img src={logoUrl} alt="Givvly" className="h-12 w-auto" />
        </Link>
        <h2 className="text-center text-3xl font-bold text-navy-900 dark:text-white">
          Réinitialiser le mot de passe
        </h2>
        <p className="mt-2 text-center text-sm text-navy-600 dark:text-navy-300">
          Ou{' '}
          <Link to="/auth/login" className="font-medium text-gold-500 hover:text-gold-400">
            retourner à la connexion
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-navy-800 rounded-lg border border-slate-200 dark:border-navy-700 shadow-sm p-6 sm:p-8">
          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 rounded-md">
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-6 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 p-4 rounded-md">
              <p className="text-sm text-green-700 dark:text-green-300">{success}</p>
            </div>
          )}

          {/* Step 1: Choose Method */}
          {step === 'method' && (
            <form onSubmit={handleInitiateReset} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-3">
                  Comment voulez-vous identifier votre compte ?
                </label>
                <div className="space-y-2">
                  {(['email', 'phone', 'name'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleSelectMethod(m)}
                      className={`w-full p-3 text-left rounded-lg border transition-all ${
                        method === m
                          ? 'border-gold-500 bg-gold-50 dark:bg-gold-900/20'
                          : 'border-slate-300 dark:border-navy-600 hover:border-gold-400'
                      }`}
                    >
                      <span
                        className={`font-medium ${
                          method === m ? 'text-gold-600 dark:text-gold-400' : 'text-navy-700 dark:text-navy-200'
                        }`}
                      >
                        {m === 'email'
                          ? '✉️ Par email'
                          : m === 'phone'
                            ? '📱 Par téléphone'
                            : '👤 Par nom/prénom'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {method && (
                <div>
                  <label htmlFor="identifier" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                    {method === 'email'
                      ? 'Adresse email'
                      : method === 'phone'
                        ? 'Numéro de téléphone'
                        : 'Prénom et nom'}
                  </label>
                  <input
                    id="identifier"
                    type={method === 'email' ? 'email' : 'text'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      method === 'email'
                        ? 'exemple@email.com'
                        : method === 'phone'
                          ? '+33612345678'
                          : 'Jean Dupont'
                    }
                    required
                    disabled={loading}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !method || !identifier}
                className="w-full px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                {loading ? 'Envoi du code...' : 'Envoyer le code'}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-navy-600 dark:text-navy-300 mb-4">
                  Un code de vérification a été envoyé à votre {method}
                </p>
                {otpExpiry && otpExpiry > 0 && (
                  <div className="flex items-center justify-center gap-2 text-sm text-amber-600 dark:text-amber-400 mb-4">
                    <Clock className="h-4 w-4" />
                    Expire dans {formatOtpTime(otpExpiry)}
                  </div>
                )}
                {otpExpiry === 0 && (
                  <div className="text-sm text-red-600 dark:text-red-400 mb-4">Code expiré, recommencez</div>
                )}
              </div>

              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                  Code de vérification (6 chiffres)
                </label>
                <input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  required
                  disabled={loading || otpExpiry === 0}
                  className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600 text-center text-xl tracking-widest font-mono"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={loading || !otp || otp.length !== 6 || otpExpiry === 0}
                className="w-full px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                {loading ? 'Vérification...' : 'Vérifier le code'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('method')
                  setOtp('')
                  setOtpExpiry(null)
                }}
                className="w-full text-sm text-navy-600 dark:text-navy-300 hover:text-navy-900 dark:hover:text-white"
              >
                ← Retour à la sélection de méthode
              </button>
            </form>
          )}

          {/* Step 3: New Password */}
          {step === 'password' && (
            <form onSubmit={handleResetPassword} className="space-y-6">
              <p className="text-sm text-navy-600 dark:text-navy-300">Entrez votre nouveau mot de passe</p>

              {/* New Password */}
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showPassword.new ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 12 caractères"
                    required
                    disabled={loading}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showPassword.confirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirmez le mot de passe"
                    required
                    disabled={loading}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="bg-slate-50 dark:bg-navy-700 rounded-lg p-4">
                <p className="text-xs font-medium text-navy-700 dark:text-navy-300 mb-2">Exigences du mot de passe :</p>
                <ul className="text-xs text-navy-600 dark:text-navy-400 space-y-1">
                  <li>• Minimum 12 caractères</li>
                  <li>• Au moins une majuscule (A-Z)</li>
                  <li>• Au moins une minuscule (a-z)</li>
                  <li>• Au moins un chiffre (0-9)</li>
                  <li>• Au moins un caractère spécial (!@#$%^&*)</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading || !newPassword || !confirmPassword}
                className="w-full px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
