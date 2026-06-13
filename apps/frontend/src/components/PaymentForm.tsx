/**
 * Payment Form Component
 * Handles donations via GeniusPay
 */

import { useState } from 'react'
import { usePayment, UsePaymentState } from '../hooks/usePayment'
import { AlertCircle, CheckCircle, Loader } from 'lucide-react'

interface PaymentFormProps {
  campaignId: string
  campaignTitle?: string
  onSuccess?: (reference: string) => void
  onError?: (error: string) => void
}

export function PaymentForm({
  campaignId,
  campaignTitle,
  onSuccess,
  onError,
}: PaymentFormProps) {
  const [formData, setFormData] = useState({
    amount: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    message: '',
    paymentMethod: 'wave' as const,
    isAnonymous: false,
  })

  const { loading, error, success, reference, paymentData, initiatePayment, reset } =
    usePayment()

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.amount || parseFloat(formData.amount) < 100) {
      const errorMsg = 'Le montant minimum est 100 XOF'
      onError?.(errorMsg)
      return
    }

    try {
      await initiatePayment({
        amount: parseFloat(formData.amount),
        description: `Donation to ${campaignTitle || 'Campaign'}`,
        paymentMethod: formData.paymentMethod,
        customer: {
          name: formData.isAnonymous ? undefined : `${formData.firstName} ${formData.lastName}`,
          email: formData.isAnonymous ? undefined : formData.email,
          phone: formData.phone,
        },
        metadata: {
          campaignId,
          message: formData.message,
          isAnonymous: formData.isAnonymous,
          donorName: formData.firstName,
          donorLastName: formData.lastName,
        },
      })

      onSuccess?.(reference || '')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment error'
      onError?.(errorMessage)
    }
  }

  // Success state
  if (success && paymentData) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-6">
        <div className="flex items-center gap-3 mb-4">
          <CheckCircle className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-semibold text-green-900">Paiement en cours</h3>
        </div>
        <p className="text-green-800 mb-4">
          Votre donation de {paymentData.amount} XOF est en cours de traitement.
        </p>
        <p className="text-sm text-green-700 mb-4">Référence: {reference}</p>
        <button
          onClick={reset}
          className="w-full rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          Nouvelle donation
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 p-6">
      <h2 className="mb-4 text-xl font-bold">Faire une donation</h2>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="h-5 w-5" />
          {error}
        </div>
      )}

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
          placeholder="Entrez le montant (minimum 100)"
          min="100"
          step="100"
          required
          disabled={loading}
          className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
        />
      </div>

      {/* Personal Info - Hidden if Anonymous */}
      {!formData.isAnonymous && (
        <>
          {/* Prénom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              disabled={loading}
              required
              className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
            />
          </div>

          {/* Nom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              disabled={loading}
              required
              className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email (Optionnel)</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
            />
          </div>
        </>
      )}

      {/* Téléphone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Téléphone *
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

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message (optionnel)
        </label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          disabled={loading}
          placeholder="Laissez un message de soutien"
          rows={3}
          className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
        />
      </div>

      {/* Méthode de paiement */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Méthode de paiement
        </label>
        <select
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={handleChange}
          disabled={loading}
          className="w-full rounded border border-gray-300 px-3 py-2 disabled:bg-gray-100"
        >
          <option value="wave">Wave</option>
          <option value="orange_money">Orange Money</option>
          <option value="mtn_money">MTN Mobile Money</option>
          <option value="moov_money">Moov Money</option>
          <option value="t_money">T-Money</option>
          <option value="paystack">Carte bancaire</option>
        </select>
      </div>

      {/* Anonyme (Positionné plus haut visuellement si besoin, mais logiquement ici) */}
      <div className="flex items-center">
        <input
          type="checkbox"
          name="isAnonymous"
          checked={formData.isAnonymous}
          onChange={handleChange}
          disabled={loading}
          className="h-4 w-4"
        />
        <label className="ml-2 text-sm text-gray-700 font-semibold">Faire un don de manière anonyme</label>
      </div>

      {/* Bouton */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
      >
        {loading && <Loader className="h-5 w-5 animate-spin" />}
        {loading ? 'Traitement...' : `Donner ${formData.amount || '0'} XOF`}
      </button>
    </form>
  )
}
