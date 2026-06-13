import { useEffect, useState } from 'react'
import { Crown, CheckCircle } from 'lucide-react'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

interface PremiumStatus {
  isPremium: boolean
  premiumSince?: string
  nextBillingDate?: string
}

export const PremiumSubscriptionSection: React.FC = () => {
  const [premiumStatus, setPremiumStatus] = useState<PremiumStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadPremiumStatus = async () => {
      const token = localStorage.getItem('auth_token')
      if (!token) return

      try {
        const res = await axios.get(`${API_URL}/profile/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        setPremiumStatus({
          isPremium: res.data.user.isPremium || false,
          premiumSince: res.data.user.premiumSince,
          nextBillingDate: res.data.user.nextBillingDate,
        })
      } catch (err) {
        setError('Erreur lors du chargement du statut premium')
      } finally {
        setLoading(false)
      }
    }

    loadPremiumStatus()
  }, [])

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-200 rounded-lg"></div>
  }

  return (
    <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-700 p-6">
      <div className="flex items-start gap-4">
        <Crown size={32} className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" />
        <div className="flex-grow">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            {premiumStatus?.isPremium ? 'Abonnement Premium Actif' : 'Passer à Premium'}
          </h3>

          {premiumStatus?.isPremium ? (
            <>
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-600" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Frais réduits sur les dons: <strong>1% + 200 FCFA</strong> (au lieu de 2% + 200 FCFA)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-600" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Frais de retrait réduits: <strong>3%</strong> (au lieu de 5%)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-600" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Limite de collecte augmentée et support prioritaire
                  </p>
                </div>
              </div>

              {premiumStatus.premiumSince && (
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Membre premium depuis: {new Date(premiumStatus.premiumSince).toLocaleDateString('fr-FR')}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Débloquez des avantages exclusifs et économisez sur chaque transaction.
              </p>
              <div className="space-y-2 mb-4 text-sm text-gray-700 dark:text-gray-300">
                <p><strong>✓</strong> Frais réduits: 1% + 200 FCFA (au lieu de 2% + 200 FCFA)</p>
                <p><strong>✓</strong> Frais de retrait: 3% (au lieu de 5%)</p>
                <p><strong>✓</strong> Limite de collecte augmentée</p>
                <p><strong>✓</strong> Support prioritaire 24/7</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded p-3 mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Prix:</strong> À partir de 5 000 FCFA/mois (payable à la demande)
                </p>
              </div>

              <button
                className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-white font-semibold py-3 rounded-lg transition-all"
              >
                Passer à Premium
              </button>

              {error && (
                <p className="text-xs text-red-600 mt-2">{error}</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
