import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from '@tanstack/react-router'

const API_URL = 'http://localhost:3333/api/v1'

type WithdrawalMode = 'anonymous' | 'identified' | null

export default function WithdrawalPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'kyc-check' | 'mode' | 'form' | 'verify' | 'success'>('kyc-check')
  const [withdrawalMode, setWithdrawalMode] = useState<WithdrawalMode>(null)
  const [kycStatus, setKycStatus] = useState<'not_started' | 'pending' | 'verified' | null>(null)
  const [userBalance, setUserBalance] = useState(0)
  const [isPremium, setIsPremium] = useState(false)
  const [estimatedDelay, setEstimatedDelay] = useState('2 à 3 jours')
  
  const [formData, setFormData] = useState({
    phoneNumber: '',
    firstName: '',
    lastName: '',
    email: '',
    amount: '',
  })
  const [verificationCode, setVerificationCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [withdrawalId, setWithdrawalId] = useState('')

  // Check KYC status on load
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const token = localStorage.getItem('auth_token')
        if (!token) {
          navigate({ to: '/auth/login' })
          return
        }

        const userResponse = await axios.get(`${API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        
        setUserBalance(userResponse.data.balance || 0)
        setIsPremium(userResponse.data.isPremium || false)
        setKycStatus(userResponse.data.kycStatus || 'not_started')
        setEstimatedDelay(userResponse.data.isPremium ? '1 jour' : '2 à 3 jours')
        
        if (userResponse.data.kycStatus === 'verified') {
          setStep('mode')
        }
      } catch (err) {
        // console.error('Error checking status:', err)
        setError('Erreur lors de la vérification de votre compte')
      }
    }

    checkStatus()
  }, [navigate])

  const handleModeSelect = (mode: 'anonymous' | 'identified') => {
    setWithdrawalMode(mode)
    setError('')
    setFormData({
      phoneNumber: '',
      firstName: '',
      lastName: '',
      email: '',
      amount: '',
    })
    setStep('form')
  }

  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  const validateForm = () => {
    if (!formData.amount) {
      setError('Le montant est requis')
      return false
    }
    
    const amount = parseFloat(formData.amount)
    if (amount <= 0) {
      setError('Le montant doit être positif')
      return false
    }

    if (withdrawalMode === 'anonymous') {
      if (!formData.phoneNumber) {
        setError('Le numéro de téléphone est requis')
        return false
      }
    } else {
      if (!formData.firstName || !formData.lastName || !formData.phoneNumber || !formData.email) {
        setError('Tous les champs sont obligatoires')
        return false
      }
    }

    return true
  }

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError('Vous devez être connecté')
        return
      }

      const payload = {
        mode: withdrawalMode,
        amount: parseFloat(formData.amount),
        phoneNumber: formData.phoneNumber,
        ...(withdrawalMode === 'identified' && {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
        })
      }

      const response = await axios.post(`${API_URL}/withdrawals`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setWithdrawalId(response.data.id)
      setSuccessMessage('Un email de confirmation a été envoyé à votre adresse.')
      setStep('verify')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la demande de retrait')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setError('Vous devez être connecté')
        return
      }

      await axios.post(
        `${API_URL}/withdrawals/${withdrawalId}/verify`,
        { verificationCode },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      setStep('success')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Code invalide')
    } finally {
      setLoading(false)
    }
  }

  // KYC Check Screen
  if (step === 'kyc-check') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v10a2 2 0 002 2h5m0 0V4m0 12h9m-9 0a2 2 0 002 2h9a2 2 0 002-2m0 0V6a2 2 0 00-2-2h-9a2 2 0 00-2 2m0 0v12" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Vérification d'Identité</h1>
          </div>

          {kycStatus === 'not_started' && (
            <>
              <p className="text-slate-600 mb-6 text-center">
                Pour retirer vos fonds, vous devez d'abord valider votre identité.
              </p>
              <button
                onClick={() => navigate({ to: '/kyc' })}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Commencer la vérification
              </button>
            </>
          )}

          {kycStatus === 'pending' && (
            <>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-yellow-800 text-sm">
                  ⏳ Votre demande de vérification est en attente de validation par notre équipe.
                </p>
              </div>
              <p className="text-slate-600 text-center text-sm">
                Vous recevrez une notification une fois votre identité vérifiée.
              </p>
            </>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Mode Selection Screen
  if (step === 'mode') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Demande de Retrait</h1>
            <p className="text-slate-600 mb-8">
              Choisissez le mode de retrait qui vous convient
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Anonymous Mode */}
              <button
                onClick={() => handleModeSelect('anonymous')}
                className="border-2 border-slate-200 rounded-lg p-6 hover:border-blue-500 hover:bg-blue-50 transition text-left"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Retrait Anonyme</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Champs minimum : numéro de téléphone et montant
                </p>
                <div className="inline-block bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-full">
                  Plus rapide
                </div>
              </button>

              {/* Identified Mode */}
              <button
                onClick={() => handleModeSelect('identified')}
                className="border-2 border-slate-200 rounded-lg p-6 hover:border-blue-500 hover:bg-blue-50 transition text-left"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Retrait Identifié</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Tous les détails : nom, prénom, téléphone, email
                </p>
                <div className="inline-block bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-full">
                  Plus sûr
                </div>
              </button>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-3">Délai estimé</h3>
            <p className="text-blue-800">
              <strong>Délai de traitement:</strong> {estimatedDelay}
            </p>
            {isPremium && (
              <p className="text-blue-700 text-sm mt-2">
                ✨ Vous êtes premium - accélération garantie
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Withdrawal Form Screen
  if (step === 'form') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <button
            onClick={() => setStep('mode')}
            className="text-blue-600 hover:text-blue-700 text-sm mb-4 flex items-center"
          >
            ← Retour
          </button>

          <h1 className="text-2xl font-bold text-slate-900 mb-1">
            {withdrawalMode === 'anonymous' ? 'Retrait Anonyme' : 'Retrait Identifié'}
          </h1>
          <p className="text-slate-600 mb-6">
            Veuillez remplir les champs ci-dessous
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmitForm} className="space-y-4">
            {/* Anonymous mode fields */}
            {withdrawalMode === 'anonymous' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Numéro de téléphone *
                  </label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => handleFormChange('phoneNumber', e.target.value)}
                    placeholder="+221 77 123 45 67"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            {/* Identified mode fields */}
            {withdrawalMode === 'identified' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Prénom *
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => handleFormChange('firstName', e.target.value)}
                      placeholder="Jean"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Nom *
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => handleFormChange('lastName', e.target.value)}
                      placeholder="Dupont"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Numéro de téléphone *
                  </label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => handleFormChange('phoneNumber', e.target.value)}
                    placeholder="+221 77 123 45 67"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleFormChange('email', e.target.value)}
                    placeholder="jean@example.com"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            {/* Amount field - same for both modes */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Montant à retirer (FCFA) *
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => handleFormChange('amount', e.target.value)}
                placeholder="Saisissez le montant"
                min="1"
                step="1"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">
                Solde disponible: {userBalance.toLocaleString()} FCFA
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-700">
                ✓ Un email de confirmation sera envoyé à votre adresse
              </p>
              <p className="text-sm text-blue-700 mt-2">
                ✓ Délai estimé: <strong>{estimatedDelay}</strong>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !formData.amount || (withdrawalMode === 'anonymous' && !formData.phoneNumber) || (withdrawalMode === 'identified' && (!formData.firstName || !formData.lastName || !formData.phoneNumber || !formData.email))}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Traitement...' : 'Continuer'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Verification Screen
  if (step === 'verify') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
        <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Vérifier votre email</h1>
          <p className="text-slate-600 mb-6">{successMessage}</p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Code de vérification
              </label>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="000000"
                maxLength="6"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center tracking-widest text-lg"
              />
              <p className="text-xs text-slate-500 mt-1">
                Entrez le code reçu par email
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !verificationCode || verificationCode.length < 6}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Vérification...' : 'Vérifier et finaliser'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Success Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Retrait confirmé!</h2>
        <p className="text-slate-600 mb-6">
          Votre demande de retrait a été approuvée. Vous recevrez une confirmation par email.
        </p>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 text-sm">
            <strong>Délai estimé:</strong> {estimatedDelay}
          </p>
        </div>
        <p className="text-slate-600 text-sm mb-6">
          Votre demande est en cours de traitement. Nous vous notifierons une fois le paiement effectué.
        </p>
        <a href="/dashboard" className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition text-center block font-semibold">
          Retourner au tableau de bord
        </a>
      </div>
    </div>
  )
}
