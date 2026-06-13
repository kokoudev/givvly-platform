import { useEffect, useState } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

export default function SharePage() {
  const { campaignId, shareToken } = useParams({ from: '/share/$campaignId' })
  const navigate = useNavigate()
  const [campaign, setCampaign] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showDonationForm, setShowDonationForm] = useState(false)
  const [donationData, setDonationData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    amount: '',
    message: '',
    isAnonymous: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [donationSuccess, setDonationSuccess] = useState(false)

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        const response = await axios.get(`${API_URL}/campaigns/${campaignId}`)
        setCampaign(response.data.data || response.data)
      } catch (err: any) {
        setError(err.response?.data?.message || 'Campagne non trouvée')
      } finally {
        setLoading(false)
      }
    }

    fetchCampaign()
  }, [campaignId])

  const handleDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const token = localStorage.getItem('auth_token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      const response = await axios.post(
        `${API_URL}/campaigns/${campaignId}/donate`,
        {
          firstName: donationData.firstName,
          lastName: donationData.lastName,
          phone: donationData.phone,
          amount: parseFloat(donationData.amount),
          message: donationData.message,
          isAnonymous: donationData.isAnonymous,
        },
        { headers }
      )

      if (response.data.paymentUrl) {
        window.location.href = response.data.paymentUrl
      } else {
        setDonationSuccess(true)
        setShowDonationForm(false)
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Erreur lors du don')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <p className="text-red-600 font-semibold mb-4">{error}</p>
          <button onClick={() => navigate({ to: '/' })} className="text-blue-600 hover:text-blue-700">
            Retour à l'accueil
          </button>
        </div>
      </div>
    )
  }

  if (donationSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-green-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Donation Réussie!</h2>
          <p className="text-slate-600 mb-6">Merci pour votre générosité. Votre donation a été enregistrée.</p>
          <button
            onClick={() => navigate({ to: '/campaigns' })}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Voir d'autres campagnes
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">GIVVLY</h1>
          </div>
          <button onClick={() => navigate({ to: '/campaigns' })} className="text-blue-600 hover:text-blue-700">
            Voir toutes les campagnes
          </button>
        </div>
      </div>

      {/* Shared by message */}
      {shareToken && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-6xl mx-auto px-4 py-3 text-center">
            <p className="text-blue-900">
              ✨ <strong>Quelqu'un a partagé</strong> cette campagne avec vous
            </p>
          </div>
        </div>
      )}

      {/* Campaign Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Campaign Info */}
          <div className="lg:col-span-2">
            {campaign.coverImageUrl && (
              <img
                src={campaign.coverImageUrl}
                alt={campaign.title}
                className="w-full h-96 object-cover rounded-xl shadow-lg mb-6"
              />
            )}

            <div className="bg-white rounded-xl shadow-lg p-8">
              {/* Title */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-3">
                  {campaign.verificationBadge && (
                    <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-semibold">
                      ✓ Vérifié
                    </span>
                  )}
                  <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                    {campaign.category}
                  </span>
                </div>
                <h1 className="text-4xl font-bold text-slate-900 mb-2">{campaign.title}</h1>
                <p className="text-slate-600">par <strong>{campaign.creator?.firstName} {campaign.creator?.lastName}</strong></p>
              </div>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-slate-700">Collecte</span>
                  <span className="text-sm text-slate-600">
                    {Math.round(((campaign.currentAmount || 0) / (campaign.targetAmount || 1)) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all"
                    style={{
                      width: `${Math.min(((campaign.currentAmount || 0) / (campaign.targetAmount || 1)) * 100, 100)}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between mt-3 text-sm">
                  <span className="font-bold text-slate-900">
                    {(campaign.currentAmount || 0).toLocaleString()} {campaign.targetCurrency}
                  </span>
                  <span className="text-slate-600">
                    {campaign.targetAmount ? (campaign.targetAmount).toLocaleString() : 0} {campaign.targetCurrency}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="prose prose-sm max-w-none text-slate-700">
                <p>{campaign.description}</p>
              </div>
            </div>
          </div>

          {/* Right: Donation Card */}
          <div>
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Faire un don</h2>

              {!showDonationForm ? (
                <button
                  onClick={() => setShowDonationForm(true)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition mb-4"
                >
                  Contribuer maintenant
                </button>
              ) : (
                <form onSubmit={handleDonationSubmit} className="space-y-4">
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Prénom</label>
                    <input
                      type="text"
                      value={donationData.firstName}
                      onChange={(e) => setDonationData({...donationData, firstName: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Jean"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
                    <input
                      type="text"
                      value={donationData.lastName}
                      onChange={(e) => setDonationData({...donationData, lastName: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Dupont"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Numéro de téléphone</label>
                    <input
                      type="tel"
                      value={donationData.phone}
                      onChange={(e) => setDonationData({...donationData, phone: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="+225 07 12 34 56 78"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Montant (FCFA)</label>
                    <input
                      type="number"
                      value={donationData.amount}
                      onChange={(e) => setDonationData({...donationData, amount: e.target.value})}
                      min="100"
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="5000"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Message (optionnel)</label>
                    <textarea
                      value={donationData.message}
                      onChange={(e) => setDonationData({...donationData, message: e.target.value})}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Votre message de soutien..."
                      rows={2}
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={donationData.isAnonymous}
                      onChange={(e) => setDonationData({...donationData, isAnonymous: e.target.checked})}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <label className="ml-2 text-sm text-slate-700">Rester anonyme</label>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Traitement...' : 'Faire un don'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowDonationForm(false)}
                    className="w-full py-2 text-slate-600 hover:text-slate-800 text-sm"
                  >
                    Annuler
                  </button>
                </form>
              )}

              {/* Sharing buttons */}
              <div className="border-t border-slate-200 pt-4 mt-4">
                <p className="text-sm text-slate-600 mb-3">Partager cette campagne:</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => {
                      const url = window.location.href
                      navigator.share({ url, title: campaign.title })
                    }}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded text-slate-600"
                    title="Partager"
                  >
                    📤
                  </button>
                  <button
                    onClick={() => {
                      const url = window.location.href
                      window.open(`https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
                    }}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded text-slate-600"
                    title="Facebook"
                  >
                    f
                  </button>
                  <button
                    onClick={() => {
                      const url = window.location.href
                      const text = `Soutenez cette campagne: ${campaign.title}`
                      window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`)
                    }}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded text-slate-600"
                    title="Twitter"
                  >
                    𝕏
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="border-t border-slate-200 pt-4 mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Donateurs</span>
                  <span className="font-semibold text-slate-900">{campaign.donorsCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Jours restants</span>
                  <span className="font-semibold text-slate-900">
                    {campaign.expiresAt ? Math.ceil((new Date(campaign.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : '∞'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
