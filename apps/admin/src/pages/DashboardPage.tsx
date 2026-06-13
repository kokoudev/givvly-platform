import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { Users, FolderKanban, DollarSign, TrendingUp, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await adminApi.getDashboard()
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Erreur lors du chargement des données</p>
      </div>
    )
  }

  const stats = data?.stats || {}

  const statCards = [
    {
      title: 'Total Utilisateurs',
      value: stats.totalUsers || 0,
      icon: Users,
      color: 'bg-blue-500',
      subtext: `${stats.activeUsers || 0} actifs, ${stats.bannedUsers || 0} bannis, ${stats.premiumUsers || 0} premium`,
    },
    {
      title: 'Campagnes',
      value: stats.totalCampaigns || 0,
      icon: FolderKanban,
      color: 'bg-green-500',
      subtext: `${stats.activeCampaigns || 0} actives, ${stats.suspendedCampaigns || 0} suspendues`,
    },
    {
      title: 'Montant collecté',
      value: (stats.totalAmount || 0).toLocaleString(),
      icon: DollarSign,
      color: 'bg-yellow-500',
      subtext: `${stats.completedDonations || 0} dons, Frais: ${(stats.totalPlatformFees || 0).toLocaleString()} FCFA`,
    },
    {
      title: 'Taux de réussite',
      value: stats.activeCampaigns && stats.totalCampaigns
        ? Math.round((stats.activeCampaigns / stats.totalCampaigns) * 100)
        : 0,
      icon: TrendingUp,
      color: 'bg-purple-500',
      subtext: '% de campagnes actives',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <span className="text-sm text-gray-500">
          Dernière mise à jour: {new Date().toLocaleString('fr-FR')}
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="text-white" size={24} />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.title}</p>
            <p className="text-xs text-gray-400 mt-2">{stat.subtext}</p>
          </div>
        ))}
      </div>

      {/* Alerts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* KYC Pending Alert */}
        <div className={`p-4 rounded-lg border-l-4 ${
          stats.pendingKYC > 0 
            ? 'bg-yellow-50 border-yellow-500' 
            : 'bg-green-50 border-green-500'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">KYC en attente</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.pendingKYC || 0}</p>
            </div>
            <a href="/kyc" className="text-primary-600 hover:text-primary-700 font-medium">
              Voir →
            </a>
          </div>
        </div>

        {/* Reports Pending Alert */}
        <div className={`p-4 rounded-lg border-l-4 ${
          stats.pendingReports > 0 
            ? 'bg-red-50 border-red-500' 
            : 'bg-green-50 border-green-500'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Signalements en attente</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.pendingReports || 0}</p>
            </div>
            <a href="/reports" className="text-primary-600 hover:text-primary-700 font-medium">
              Voir →
            </a>
          </div>
        </div>

        {/* Suspended Campaigns Alert */}
        <div className={`p-4 rounded-lg border-l-4 ${
          stats.suspendedCampaigns > 0 
            ? 'bg-orange-50 border-orange-500' 
            : 'bg-green-50 border-green-500'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Campagnes suspendues</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.suspendedCampaigns || 0}</p>
            </div>
            <a href="/campaigns?status=SUSPENDED" className="text-primary-600 hover:text-primary-700 font-medium">
              Voir →
            </a>
          </div>
        </div>
      </div>

      {/* Data section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent users */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={20} className="text-primary-600" />
            Utilisateurs récents
          </h3>
          <div className="space-y-3">
            {data?.recentUsers?.slice(0, 5).map((user: any) => (
              <div key={user.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium text-sm">
                      {(user.firstName || user.email)[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {user.firstName || user.email}
                    </p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {user.isActive ? 'Actif' : 'Banni'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent campaigns */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FolderKanban size={20} className="text-green-600" />
            Campagnes récentes
          </h3>
          <div className="space-y-3">
            {data?.recentCampaigns?.slice(0, 5).map((campaign: any) => (
              <div key={campaign.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <FolderKanban size={14} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{campaign.title}</p>
                    <p className="text-xs text-gray-500">
                      {(campaign.currentAmount || 0).toLocaleString()} / {(campaign.targetAmount || 0).toLocaleString()} FCFA
                    </p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  campaign.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                  campaign.status === 'SUSPENDED' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {campaign.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <AlertTriangle size={20} className="text-orange-600" />
          Actions rapides
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a href="/kyc" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <p className="font-medium text-gray-800">Vérifications KYC en attente</p>
            <p className="text-sm text-gray-500 mt-1">Approuver ou rejeter les documents</p>
          </a>
          <a href="/reports" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <p className="font-medium text-gray-800">Signalements</p>
            <p className="text-sm text-gray-500 mt-1">Modérer les contenus signalés</p>
          </a>
          <a href="/users?status=banned" className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <p className="font-medium text-gray-800">Utilisateurs bannis</p>
            <p className="text-sm text-gray-500 mt-1">Gérer les comptes suspendus</p>
          </a>
        </div>
      </div>
    </div>
  )
}
