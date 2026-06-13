import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { Search, Eye, Ban, Trash2, CheckCircle } from 'lucide-react'

export default function CampaignsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['campaigns', page, search, statusFilter],
    queryFn: async () => {
      const response = await adminApi.getCampaigns({
        page,
        limit: 20,
        search: search || undefined,
        status: statusFilter || undefined,
      })
      return response.data
    },
  })

  const banMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.banCampaign(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      alert('Campagne suspendue avec succès')
    },
  })

  const restoreMutation = useMutation({
    mutationFn: (id: string) => adminApi.restoreCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      alert('Campagne restaurée avec succès')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      alert('Campagne supprimée (soft delete)')
    },
  })

  const handleBan = (id: string) => {
    const reason = prompt('Raison de la suspension :')
    if (reason) banMutation.mutate({ id, reason })
  }

  const campaigns = data?.campaigns?.data || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Gestion des Campagnes</h2>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par titre, description..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">Tous les statuts</option>
            <option value="ACTIVE">Actives</option>
            <option value="SUSPENDED">Suspendues</option>
            <option value="COMPLETED">Terminées</option>
            <option value="EXPIRED">Expirées</option>
          </select>
        </div>
      </div>

      {/* Campaigns table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campagne</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Créateur</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Collecté</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Objectif</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </td>
              </tr>
            ) : campaigns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  Aucune campagne trouvée
                </td>
              </tr>
            ) : (
              campaigns.map((campaign: any) => (
                <tr key={campaign.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-800">{campaign.title}</p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {campaign.description?.substring(0, 80)}...
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {campaign.creator?.firstName || campaign.creator?.email}
                      </p>
                      <p className="text-xs text-gray-500">{campaign.creator?.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-green-600">
                      {(campaign.currentAmount || 0).toLocaleString()} FCFA
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-600">
                      {(campaign.targetAmount || 0).toLocaleString()} FCFA
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      campaign.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      campaign.status === 'SUSPENDED' ? 'bg-red-100 text-red-700' :
                      campaign.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <a
                        href={`/campaigns/${campaign.id}`}
                        className="p-2 hover:bg-gray-200 rounded-lg text-gray-600"
                        title="Voir détails"
                      >
                        <Eye size={16} />
                      </a>
                      {campaign.status !== 'SUSPENDED' && !campaign.deletedAt && (
                        <button
                          onClick={() => handleBan(campaign.id)}
                          className="p-2 hover:bg-red-100 rounded-lg text-red-600"
                          title="Suspendre"
                        >
                          <Ban size={16} />
                        </button>
                      )}
                      {campaign.status === 'SUSPENDED' && (
                        <button
                          onClick={() => restoreMutation.mutate(campaign.id)}
                          className="p-2 hover:bg-green-100 rounded-lg text-green-600"
                          title="Restaurer"
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}
                      {!campaign.deletedAt && (
                        <button
                          onClick={() => {
                            if (confirm('Supprimer cette campagne ?')) {
                              deleteMutation.mutate(campaign.id)
                            }
                          }}
                          className="p-2 hover:bg-orange-100 rounded-lg text-orange-600"
                          title="Supprimer"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
