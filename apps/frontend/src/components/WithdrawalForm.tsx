/**
 * Withdrawal Form Component
 * Handles withdrawals via MoneyFusion (Payout)
 * Supports both anonymous and identified withdrawals
 * Requires KYC verification for identified withdrawals
 */

import { useState, useEffect } from 'react'
import { useWithdrawal } from '../hooks/usePayment'
import { AlertCircle, CheckCircle, Loader, Clock } from 'lucide-react'

interface WithdrawalFormProps {
  userId: string
  isPremium: boolean
  isKYCVerified: boolean
  onSuccess?: (tokenPay: string) => void
  onError?: (error: string) => void
}

export function WithdrawalForm({
  userId,
  isPremium,
  isKYCVerified,
  onSuccess,
  onError,
}: WithdrawalFormProps) {
  const [withdrawalType, setWithdrawalType] = useState<'anonymous' | 'identified'>(
    'anonymous',
  )

  const [formData, setFormData] = useState({
    amount: '',
    phone: '',
    firstName: '',
    lastName: '',
    email: '',
    countryCode: 'ci',
    withdrawMode: 'mtn-ci',
  })

  const [showKYCWarning, setShowKYCWarning] = useState(!isKYCVerified && withdrawalType === 'identified')

  const { loading, error, success, tokenPay, estimatedDelay, requestWithdrawal, reset } =
    useWithdrawal()

  useEffect(() => {
    setShowKYCWarning(!isKYCVerified && withdrawalType === 'identified')
  }, [isKYCVerified, withdrawalType])

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleWithdrawalTypeChange = (type: 'anonymous' | 'identified') => {
    setWithdrawalType(type)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.amount || parseFloat(formData.amount) < 500) {
      const errorMsg = 'Le montant minimum est 500 XOF'
      onError?.(errorMsg)
      return
    }

    if (withdrawalType === 'identified' && !isKYCVerified) {
      const errorMsg = 'Vous devez vérifier votre identité avant de faire un retrait identifié'
      onError?.(errorMsg)
      return
    }

    if (withdrawalType === 'identified') {
      if (!formData.firstName || !formData.lastName || !formData.email) {
        const errorMsg = 'Tous les champs sont obligatoires'
        onError?.(errorMsg)
        return
      }
    }

    try {
      await requestWithdrawal({
        amount: parseFloat(formData.amount),
        phone: formData.phone,
        countryCode: formData.countryCode,
        withdrawMode: formData.withdrawMode,
        isAnonymous: withdrawalType === 'anonymous',
        firstName: withdrawalType === 'identified' ? formData.firstName : undefined,
        lastName: withdrawalType === 'identified' ? formData.lastName : undefined,
        email: withdrawalType === 'identified' ? formData.email : undefined,
      })

      onSuccess?.(tokenPay || '')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Withdrawal error'
      onError?.(errorMessage)
    }
  }

  // Success state
  if (success && tokenPay) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6">
        <div className="flex items-center gap-3 mb-4">
          <CheckCircle className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-semibold text-green-900">Retrait demandé</h3>
        </div>

        <div className="space-y-3 mb-6 text-green-800">
          <p>
            Votre demande de retrait de{' '}
            <span className="font-semibold">{formData.amount} XOF</span> a été acceptée.
          </p>

          <div className="flex items-center gap-2 rounded bg-green-100 p-3">
            <Clock className="h-5 w-5 text-green-700" />
            <div>
              <p className="text-sm font-medium">Délai estimé: {estimatedDelay}</p>
              <p className="text-xs">
                {isPremium
                  ? 'Vous êtes abonné premium - retrait en 1 jour'
                  : 'Retrait standard - 2 à 3 jours'}
              </p>
            </div>
          </div>

          <p className="text-sm">
            L'argent sera envoyé au numéro <span className="font-mono">{formData.phone}</span>
          </p>

          <p className="text-xs opacity-75">Token: {tokenPay}</p>
        </div>

        <p className="text-sm text-green-700 mb-4">
          Vous pouvez vérifier l'état de votre retrait à tout moment depuis votre tableau de bord.
        </p>

        <button
          onClick={reset}
          className="w-full rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          Nouveau retrait
        </button>
      </div>
    )
  }

  // KYC warning
  if (showKYCWarning) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <div className="flex items-center gap-3 mb-4">
          <AlertCircle className="h-6 w-6 text-yellow-600" />
          <h3 className="text-lg font-semibold text-yellow-900">Vérification requise</h3>
        </div>
        <p className="text-yellow-800 mb-4">
          Pour effectuer un retrait identifié, vous devez d'abord vérifier votre identité en
          envoyant une copie de votre pièce d'identité.
        </p>
        <button
          onClick={() => window.location.href = '/kyc'}
          className="w-full rounded bg-yellow-600 px-4 py-2 text-white hover:bg-yellow-700"
        >
          Vérifier mon identité
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 p-6">
      <h2 className="mb-4 text-xl font-bold">Demander un retrait</h2>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}

      {/* Type de retrait */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Type de retrait</label>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => handleWithdrawalTypeChange('anonymous')}
            className={`flex-1 rounded border-2 px-4 py-2 text-center font-medium transition ${
              withdrawalType === 'anonymous'
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
            }`}
          >
            Retrait Anonyme
          </button>
          <button
            type="button"
            onClick={() => handleWithdrawalTypeChange('identified')}
            className={`flex-1 rounded border-2 px-4 py-2 text-center font-medium transition ${
              withdrawalType === 'identified'
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
            }`}
          >
            Retrait Identifié
          </button>
        </div>
      </div>

      {/* Montant */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Montant (XOF) *
        </label>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          placeholder="Entrez le montant (minimum 500)"
          min="500"
          step="100"
          required
          disabled={loading}
          className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
        />
        <p className="text-xs text-gray-600 mt-1">
          Délai estimé: {isPremium ? '1 jour' : '2 à 3 jours'}
        </p>
      </div>

      {/* Téléphone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Numéro de téléphone *
        </label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+225701234567"
          required
          disabled={loading}
          className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
        />
      </div>

      {/* Pays et méthode */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pays</label>
          <select
            name="countryCode"
            value={formData.countryCode}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
          >
            <option value="ci">Côte d'Ivoire</option>
            <option value="sn">Sénégal</option>
            <option value="bf">Burkina Faso</option>
            <option value="bj">Bénin</option>
            <option value="tg">Togo</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Opérateur</label>
          <select
            name="withdrawMode"
            value={formData.withdrawMode}
            onChange={handleChange}
            disabled={loading}
            className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
          >
            {formData.countryCode === 'ci' && (
              <>
                <option value="mtn-ci">MTN</option>
                <option value="orange-money-ci">Orange Money</option>
                <option value="moov-ci">Moov</option>
                <option value="wave-ci">Wave</option>
              </>
            )}
            {formData.countryCode === 'sn' && (
              <>
                <option value="orange-money-senegal">Orange Money</option>
                <option value="free-money-senegal">Free Money</option>
                <option value="wave-senegal">Wave</option>
              </>
            )}
            {formData.countryCode === 'bf' && (
              <>
                <option value="orange-money-burkina">Orange Money</option>
                <option value="moov-burkina-faso">Moov</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Champs identifiés */}
      {withdrawalType === 'identified' && (
        <>
          <div className="rounded bg-blue-50 p-4">
            <p className="text-sm text-blue-800 mb-3">
              Retrait identifié - informations obligatoires:
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom *
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bouton */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
      >
        {loading && <Loader className="h-5 w-5 animate-spin" />}
        {loading ? 'Traitement...' : `Retirer ${formData.amount || '0'} XOF`}
      </button>
    </form>
  )
}
