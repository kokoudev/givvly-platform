import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { Phone, Mail, User, DollarSign } from 'lucide-react'

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const response = await adminApi.getCampaign(id!)
      return response.data
    },
  })

  const banMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.banCampaign(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] })
      alert('Campagne suspendue avec succès')
    },
  })

  const restoreMutation = useMutation({
    mutationFn: (id: string) => adminApi.restoreCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] })
      alert('Campagne restaurée avec succès')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCampaign(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] })
      alert('Campagne supprimée (soft delete)')
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!data) return null

  const campaign = data.campaign

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <a href="/campaigns" className="text-sm text-primary-600 hover:underline">&larr; Retour aux campagnes</a>
          <h2 className="text-2xl font-bold text-gray-800 mt-1">Détails de la campagne</h2>
        </div>
        <div className="flex gap-2">
          {campaign.deletedAt ? (
            <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">Supprimée</span>
          ) : campaign.status === 'SUSPENDED' ? (
            <button
              onClick={() => restoreMutation.mutate(campaign.id)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Restaurer
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  const reason = prompt('Raison de la suspension :')
                  if (reason) banMutation.mutate({ id: campaign.id, reason })
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Suspendre
              </button>
              <button
                onClick={() => {
                  if (confirm('Supprimer définitivement cette campagne ?')) {
                    deleteMutation.mutate(campaign.id)
                  }
                }}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      </div>

      {/* Campaign info */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-start gap-6">
          {campaign.coverImageUrl ? (
            <img src={campaign.coverImageUrl} alt={campaign.title} className="w-48 h-32 object-cover rounded-lg" />
          ) : (
            <div className="w-48 h-32 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-400">Pas d'image</span>
            </div>
          )}
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800">{campaign.title}</h3>
            <p className="text-gray-500 mt-1">{campaign.description?.substring(0, 200)}...</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-xs text-gray-500">Collecté</p>
                <p className="text-lg font-bold text-green-600">{(campaign.currentAmount || 0).toLocaleString()} FCFA</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Objectif</p>
                <p className="text-lg font-bold text-gray-800">{(campaign.targetAmount || 0).toLocaleString()} FCFA</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Dons</p>
                <p className="text-lg font-bold text-gray-800">{campaign.donorCount}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Statut</p>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  campaign.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                  campaign.status === 'SUSPENDED' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {campaign.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Creator info */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <User size={20} />
          Créateur
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <User size={16} />
            <span>{campaign.creator?.firstName || campaign.creator?.email}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Mail size={16} />
            <span>{campaign.creator?.email}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Phone size={16} />
            <span>{campaign.creator?.phone || 'Non renseigné'}</span>
          </div>
        </div>
      </div>

      {/* Donations with phone numbers visible (even for anonymous) */}
      {campaign.donations && campaign.donations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <DollarSign size={20} />
            Dons ({campaign.donations.length}) - ADMIN VOIT TOUT
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Donateur</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Email</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Téléphone</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Montant</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {campaign.donations.map((donation: any) => (
                  <tr key={donation.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {donation.isAnonymous && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Anonyme</span>
                        )}
                        <span className="font-medium">
                          {donation.isAnonymous
                            ? (donation.anonymousDonorName || 'Anonyme')
                            : (donation.donor?.firstName || 'Inconnu')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {donation.isAnonymous
                        ? (donation.anonymousDonorEmail || 'Non renseigné')
                        : (donation.donor?.email || 'Non renseigné')}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {/* ADMIN VOIT LE NUMÉRO MÊME POUR LES DONS ANONYMES */}
                      {donation.isAnonymous
                        ? (donation.anonymousDonorPhone || donation.donor?.phone || 'Non renseigné')
                        : (donation.donor?.phone || 'Non renseigné')}
                    </td>
                    <td className="px-4 py-3 font-semibold text-green-600">
                      +{(donation.amount || 0).toLocaleString()} FCFA
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(donation.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
