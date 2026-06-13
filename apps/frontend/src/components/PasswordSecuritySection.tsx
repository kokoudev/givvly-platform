import { useState } from 'react'
import { Lock, Eye, EyeOff } from 'lucide-react'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

interface PasswordSecuritySectionProps {
  hasLocalPassword: boolean
  onSuccess: () => void
}

export const PasswordSecuritySection: React.FC<PasswordSecuritySectionProps> = ({
  hasLocalPassword,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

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

  const getPasswordStrength = (password: string): { strength: string; color: string } => {
    if (!password) return { strength: '', color: '' }

    let strength = 0
    if (password.length >= 12) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/\d/.test(password)) strength++
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++

    if (strength <= 2) return { strength: 'Faible', color: 'text-red-500' }
    if (strength <= 3) return { strength: 'Moyen', color: 'text-yellow-500' }
    if (strength <= 4) return { strength: 'Bon', color: 'text-blue-500' }
    return { strength: 'Excellent', color: 'text-green-500' }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleTogglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const token = localStorage.getItem('auth_token')

      // Validation
      if (!formData.newPassword) {
        setError('Veuillez entrer un nouveau mot de passe')
        setLoading(false)
        return
      }

      if (formData.newPassword !== formData.confirmPassword) {
        setError('Les mots de passe ne correspondent pas')
        setLoading(false)
        return
      }

      if (!validatePassword(formData.newPassword)) {
        setError(
          'Le mot de passe doit contenir au moins 12 caractères avec majuscule, minuscule, chiffre et caractère spécial'
        )
        setLoading(false)
        return
      }

      // Determine endpoint based on hasLocalPassword
      const endpoint = hasLocalPassword ? '/password/update-password' : '/password/create-password'

      const payload = hasLocalPassword
        ? {
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword,
            confirmNewPassword: formData.confirmPassword,
          }
        : {
            password: formData.newPassword,
            confirmPassword: formData.confirmPassword,
          }

      const response = await axios.post(`${API_URL}${endpoint}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setSuccess(response.data.message || 'Mot de passe mis à jour avec succès')
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      // Call onSuccess after a short delay
      setTimeout(() => {
        onSuccess()
      }, 1500)
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Une erreur est survenue'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = getPasswordStrength(formData.newPassword)

  return (
    <div className="bg-white dark:bg-navy-800 rounded-lg border border-slate-200 dark:border-navy-700 p-6 shadow-sm">
      <div className="flex items-center mb-6">
        <Lock className="h-6 w-6 text-gold-500 mr-3" />
        <h3 className="text-lg font-semibold text-navy-900 dark:text-white">Sécurité du compte</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 rounded-md">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 p-4 rounded-md">
            <p className="text-sm text-green-700 dark:text-green-300">{success}</p>
          </div>
        )}

        {/* Current Password - Only if user has local password */}
        {hasLocalPassword && (
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
              Mot de passe actuel *
            </label>
            <div className="relative">
              <input
                type={showPasswords.current ? 'text' : 'password'}
                id="currentPassword"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleInputChange}
                required
                disabled={loading}
                className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600"
                placeholder="Entrez votre mot de passe actuel"
              />
              <button
                type="button"
                onClick={() => handleTogglePasswordVisibility('current')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-navy-200"
              >
                {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {/* New Password */}
        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
            {hasLocalPassword ? 'Nouveau mot de passe' : 'Créer un mot de passe'} *
          </label>
          <div className="relative">
            <input
              type={showPasswords.new ? 'text' : 'password'}
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleInputChange}
              required
              disabled={loading}
              className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600"
              placeholder="Entrez un nouveau mot de passe"
            />
            <button
              type="button"
              onClick={() => handleTogglePasswordVisibility('new')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-navy-200"
            >
              {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Password Strength Indicator */}
          {formData.newPassword && (
            <div className="mt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600 dark:text-navy-300">Force du mot de passe:</span>
                <span className={`text-xs font-medium ${passwordStrength.color}`}>{passwordStrength.strength}</span>
              </div>
              <div className="mt-1 w-full bg-slate-200 dark:bg-navy-600 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    passwordStrength.strength === 'Faible'
                      ? 'bg-red-500 w-1/4'
                      : passwordStrength.strength === 'Moyen'
                        ? 'bg-yellow-500 w-1/2'
                        : passwordStrength.strength === 'Bon'
                          ? 'bg-blue-500 w-3/4'
                          : 'bg-green-500 w-full'
                  }`}
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-navy-300 mt-2">
                Minimum: 12 caractères, majuscule, minuscule, chiffre et caractère spécial
              </p>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
            Confirmer le mot de passe *
          </label>
          <div className="relative">
            <input
              type={showPasswords.confirm ? 'text' : 'password'}
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              required
              disabled={loading}
              className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white placeholder-slate-400 dark:placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 dark:disabled:bg-navy-600"
              placeholder="Confirmez le mot de passe"
            />
            <button
              type="button"
              onClick={() => handleTogglePasswordVisibility('confirm')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-navy-200"
            >
              {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Password Match Indicator */}
          {formData.newPassword && formData.confirmPassword && (
            <p
              className={`text-xs mt-2 ${
                formData.newPassword === formData.confirmPassword ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {formData.newPassword === formData.confirmPassword ? '✓ Les mots de passe correspondent' : '✗ Les mots de passe ne correspondent pas'}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !formData.newPassword || !formData.confirmPassword}
          className="w-full px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
        >
          {loading ? 'En cours...' : hasLocalPassword ? 'Mettre à jour le mot de passe' : 'Créer le mot de passe'}
        </button>
      </form>
    </div>
  )
}
