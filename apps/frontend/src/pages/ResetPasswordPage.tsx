import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Mail, Phone, User, Lock, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

type Step = 'identifier' | 'otp' | 'new-password' | 'success'

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('identifier')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Step 1: Identifier
  const [identifier, setIdentifier] = useState('')
  const [method, setMethod] = useState<'email' | 'phone' | 'name'>('email')

  // Step 2: OTP
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState('')

  // Step 3: New Password
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleInitiateReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier) {
      setError('Veuillez entrer votre identifiant')
      return
    }

    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_URL}/password/reset/initiate`, {
        identifier,
        method,
      })

      setSuccess('Code de vérification envoyé avec succès')
      setTimeout(() => {
        setSuccess('')
        setStep('otp')
      }, 1500)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'envoi du code')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otp || otp.length !== 6) {
      setError('Veuillez entrer le code à 6 chiffres')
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
      setTimeout(() => {
        setSuccess('')
        setStep('new-password')
      }, 1000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Code invalide ou expiré')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()

    // Password strength validation
    const isStrongPassword = (password: string) => {
      return password.length >= 12 &&
             /[A-Z]/.test(password) &&
             /[a-z]/.test(password) &&
             /\d/.test(password) &&
             /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    }

    if (!isStrongPassword(newPassword)) {
      setError('Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et caractère spécial.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)
    setError('')

    try {
      await axios.post(`${API_URL}/password/reset/confirm`, {
        token: resetToken,
        newPassword,
        confirmNewPassword: confirmPassword,
      })

      setStep('success')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la réinitialisation')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-navy-100 dark:bg-navy-800 rounded-2xl mb-4">
            <Lock className="w-8 h-8 text-navy-900 dark:text-gold-500" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white mb-2">
            Réinitialiser le mot de passe
          </h1>
          <p className="text-navy-600 dark:text-navy-400">
            {step === 'identifier' && 'Choisissez comment vous identifier'}
            {step === 'otp' && 'Entrez le code de vérification'}
            {step === 'new-password' && 'Définissez votre nouveau mot de passe'}
            {step === 'success' && 'Mot de passe réinitialisé'}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className={`flex items-center ${step === 'identifier' ? 'text-navy-900 dark:text-white' : 'text-slate-400 dark:text-navy-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step === 'identifier' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900' : 'bg-slate-200 dark:bg-navy-800'
            }`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Identifier</span>
          </div>
          <div className={`w-12 h-0.5 mx-2 ${['otp', 'new-password', 'success'].includes(step) ? 'bg-navy-900 dark:bg-gold-500' : 'bg-slate-200 dark:bg-navy-800'}`} />
          <div className={`flex items-center ${['otp', 'new-password', 'success'].includes(step) ? 'text-navy-900 dark:text-white' : 'text-slate-400 dark:text-navy-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              ['otp', 'new-password', 'success'].includes(step) ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900' : 'bg-slate-200 dark:bg-navy-800'
            }`}>
              2
            </div>
            <span className="ml-2 text-sm font-medium">Vérifier</span>
          </div>
          <div className={`w-12 h-0.5 mx-2 ${['new-password', 'success'].includes(step) ? 'bg-navy-900 dark:bg-gold-500' : 'bg-slate-200 dark:bg-navy-800'}`} />
          <div className={`flex items-center ${['new-password', 'success'].includes(step) ? 'text-navy-900 dark:text-white' : 'text-slate-400 dark:text-navy-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              ['new-password', 'success'].includes(step) ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900' : 'bg-slate-200 dark:bg-navy-800'
            }`}>
              3
            </div>
            <span className="ml-2 text-sm font-medium">Nouveau mot de passe</span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
            <p className="text-green-700 dark:text-green-300 text-sm">{success}</p>
          </div>
        )}

        {/* Step 1: Identifier */}
        {step === 'identifier' && (
          <div className="card p-6 sm:p-8">
            <form onSubmit={handleInitiateReset} className="space-y-5">
              {/* Method Selection */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-3">
                  Méthode d'identification
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod('email')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      method === 'email'
                        ? 'border-navy-900 dark:border-gold-500 bg-navy-50 dark:bg-navy-800'
                        : 'border-slate-200 dark:border-navy-700 hover:border-navy-300 dark:hover:border-navy-600'
                    }`}
                  >
                    <Mail className={`w-5 h-5 ${method === 'email' ? 'text-navy-900 dark:text-gold-500' : 'text-navy-400'}`} />
                    <span className="text-xs font-medium">Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod('phone')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      method === 'phone'
                        ? 'border-navy-900 dark:border-gold-500 bg-navy-50 dark:bg-navy-800'
                        : 'border-slate-200 dark:border-navy-700 hover:border-navy-300 dark:hover:border-navy-600'
                    }`}
                  >
                    <Phone className={`w-5 h-5 ${method === 'phone' ? 'text-navy-900 dark:text-gold-500' : 'text-navy-400'}`} />
                    <span className="text-xs font-medium">Téléphone</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod('name')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      method === 'name'
                        ? 'border-navy-900 dark:border-gold-500 bg-navy-50 dark:bg-navy-800'
                        : 'border-slate-200 dark:border-navy-700 hover:border-navy-300 dark:hover:border-navy-600'
                    }`}
                  >
                    <User className={`w-5 h-5 ${method === 'name' ? 'text-navy-900 dark:text-gold-500' : 'text-navy-400'}`} />
                    <span className="text-xs font-medium">Nom</span>
                  </button>
                </div>
              </div>

              {/* Identifier Input */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-2">
                  {method === 'email' && 'Adresse email'}
                  {method === 'phone' && 'Numéro de téléphone'}
                  {method === 'name' && 'Nom complet (Prénom Nom)'}
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    method === 'email' ? 'votre@email.com' :
                    method === 'phone' ? '+221 77 000 00 00' :
                    'Jean Dupont'
                  }
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-navy-600 bg-white dark:bg-navy-800 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-400 text-white dark:text-navy-900 font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Envoi...' : 'Envoyer le code de vérification'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate({ to: '/auth/login' })}
                className="w-full py-3 text-navy-600 dark:text-navy-400 font-medium text-sm hover:text-navy-900 dark:hover:text-white transition-colors"
              >
                Retour à la connexion
              </button>
            </form>
          </div>
        )}

        {/* Step 2: OTP */}
        {step === 'otp' && (
          <div className="card p-6 sm:p-8">
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center mb-6">
                <p className="text-sm text-navy-600 dark:text-navy-400">
                  Entrez le code à 6 chiffres envoyé à votre {method === 'email' ? 'email' : method === 'phone' ? 'téléphone' : 'adresse'}
                </p>
                <p className="text-xs text-navy-500 dark:text-navy-500 mt-1">
                  {identifier}
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-2">
                  Code de vérification
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-navy-600 bg-white dark:bg-navy-800 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 text-sm text-center text-2xl tracking-widest font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-3 bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-400 text-white dark:text-navy-900 font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Vérification...' : 'Vérifier le code'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setStep('identifier')}
                className="w-full py-3 text-navy-600 dark:text-navy-400 font-medium text-sm hover:text-navy-900 dark:hover:text-white transition-colors"
              >
                Changer l'identifiant
              </button>
            </form>
          </div>
        )}

        {/* Step 3: New Password */}
        {step === 'new-password' && (
          <div className="card p-6 sm:p-8">
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-2">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 12 caractères"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-navy-600 bg-white dark:bg-navy-800 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy-700 dark:text-navy-300 mb-2">
                  Confirmer le mot de passe
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirmez le mot de passe"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-navy-600 bg-white dark:bg-navy-800 text-navy-900 dark:text-white placeholder-navy-400 dark:placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-gold-500 text-sm"
                />
              </div>

              <div className="bg-slate-50 dark:bg-navy-800 rounded-lg p-4">
                <p className="text-xs text-navy-600 dark:text-navy-400 mb-2 font-semibold">Exigences du mot de passe :</p>
                <ul className="text-xs text-navy-500 dark:text-navy-500 space-y-1">
                  <li>• Minimum 12 caractères</li>
                  <li>• Au moins une majuscule</li>
                  <li>• Au moins une minuscule</li>
                  <li>• Au moins un chiffre</li>
                  <li>• Au moins un caractère spécial (!@#$%^&*)</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={loading || !newPassword}
                className="w-full py-3 bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-400 text-white dark:text-navy-900 font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setStep('otp')}
                className="w-full py-3 text-navy-600 dark:text-navy-400 font-medium text-sm hover:text-navy-900 dark:hover:text-white transition-colors"
              >
                Retour
              </button>
            </form>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 'success' && (
          <div className="card p-6 sm:p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
              Mot de passe réinitialisé !
            </h2>
            <p className="text-navy-600 dark:text-navy-400 mb-6">
              Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
            </p>
            <button
              onClick={() => navigate({ to: '/auth/login' })}
              className="w-full py-3 bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:hover:bg-gold-400 text-white dark:text-navy-900 font-bold rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
            >
              Se connecter
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
