import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { BarChart3, TrendingUp, DollarSign, Users } from 'lucide-react'

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const response = await adminApi.getDashboard()
      return response.data
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const stats = data?.stats || {}

  const metrics = [
    {
      label: 'Utilisateurs Actifs',
      value: stats.activeUsers || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Utilisateurs Premium',
      value: stats.premiumUsers || 0,
      icon: Users,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      label: 'Campagnes Actives',
      value: stats.activeCampaigns || 0,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Campagnes Suspendues',
      value: stats.suspendedCampaigns || 0,
      icon: TrendingUp,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      label: 'Dons Complétés',
      value: stats.completedDonations || 0,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'KYC en Attente',
      value: stats.pendingKYC || 0,
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      label: 'Signalements en Attente',
      value: stats.pendingReports || 0,
      icon: Users,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ]

  const totalAmount = stats.totalAmount || 0
  const totalPlatformFees = stats.totalPlatformFees || 0
  const averageDonation = stats.completedDonations > 0 ? Math.round(totalAmount / stats.completedDonations) : 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Analytique et Statistiques</h2>
        <p className="text-sm text-gray-500">
          Mise à jour automatique: Toutes les 30 secondes
        </p>
      </div>

      {/* Key metrics grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div key={metric.label} className={`${metric.bgColor} rounded-lg p-4`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-medium mb-1">{metric.label}</p>
                <p className={`text-2xl font-bold ${metric.color}`}>{metric.value.toLocaleString()}</p>
              </div>
              <metric.icon size={24} className={`${metric.color} opacity-50`} />
            </div>
          </div>
        ))}
      </div>

      {/* Financial metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Montant Total Collecté</h3>
            <DollarSign size={24} className="text-green-600" />
          </div>
          <p className="text-3xl font-bold text-green-600 mb-2">
            {totalAmount.toLocaleString()} FCFA
          </p>
          <p className="text-sm text-gray-500">
            {stats.completedDonations || 0} dons complétés
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Frais Plateforme Collectés</h3>
            <DollarSign size={24} className="text-orange-600" />
          </div>
          <p className="text-3xl font-bold text-orange-600 mb-2">
            {totalPlatformFees.toLocaleString()} FCFA
          </p>
          <p className="text-sm text-gray-500">
            {((totalPlatformFees / totalAmount) * 100).toFixed(1)}% du total collecté
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Don Moyen</h3>
            <DollarSign size={24} className="text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-blue-600 mb-2">
            {averageDonation.toLocaleString()} FCFA
          </p>
          <p className="text-sm text-gray-500">
            Par don complété
          </p>
        </div>
      </div>

      {/* User breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={20} className="text-primary-600" />
            Répartition des Utilisateurs
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Utilisateurs</span>
              <span className="font-semibold text-gray-800">{(stats.totalUsers || 0).toLocaleString()}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: '100%' }}
              ></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Utilisateurs Actifs</span>
              <span className="font-semibold text-green-600">
                {(stats.activeUsers || 0).toLocaleString()} ({((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: `${(stats.activeUsers / stats.totalUsers) * 100}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Utilisateurs Premium</span>
              <span className="font-semibold text-yellow-600">
                {(stats.premiumUsers || 0).toLocaleString()} ({((stats.premiumUsers / stats.totalUsers) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-yellow-600 h-2 rounded-full"
                style={{ width: `${(stats.premiumUsers / stats.totalUsers) * 100}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Utilisateurs Bannis</span>
              <span className="font-semibold text-red-600">
                {(stats.bannedUsers || 0).toLocaleString()} ({((stats.bannedUsers / stats.totalUsers) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-red-600 h-2 rounded-full"
                style={{ width: `${(stats.bannedUsers / stats.totalUsers) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 size={20} className="text-green-600" />
            Statut des Campagnes
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Campagnes</span>
              <span className="font-semibold text-gray-800">{(stats.totalCampaigns || 0).toLocaleString()}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: '100%' }}
              ></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Campagnes Actives</span>
              <span className="font-semibold text-green-600">
                {(stats.activeCampaigns || 0).toLocaleString()} ({((stats.activeCampaigns / stats.totalCampaigns) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: `${(stats.activeCampaigns / stats.totalCampaigns) * 100}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Campagnes Suspendues</span>
              <span className="font-semibold text-red-600">
                {(stats.suspendedCampaigns || 0).toLocaleString()} ({((stats.suspendedCampaigns / stats.totalCampaigns) * 100).toFixed(1)}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-red-600 h-2 rounded-full"
                style={{ width: `${(stats.suspendedCampaigns / stats.totalCampaigns) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Fee breakdown */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Détails des Frais de Plateforme</h3>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-3">
            <strong>Structure des frais:</strong>
          </p>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>200 FCFA</strong> frais fixes de maintenance pour chaque don</li>
            <li>• <strong>2% + 200 FCFA</strong> pour les utilisateurs standard</li>
            <li>• <strong>1% + 200 FCFA</strong> pour les utilisateurs premium</li>
            <li>• <strong>5% frais de retrait</strong> pour les utilisateurs standard</li>
            <li>• <strong>3% frais de retrait</strong> pour les utilisateurs premium</li>
          </ul>
          <p className="text-xs text-gray-500 mt-4">
            Les frais affichés incluent tous les frais de transaction (plateforme + paiement).
          </p>
        </div>
      </div>
    </div>
  )
}
