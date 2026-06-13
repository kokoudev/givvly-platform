import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { User, Mail, Phone, Calendar, DollarSign, FolderKanban, Eye } from 'lucide-react'

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const response = await adminApi.getUser(id!)
      return response.data
    },
  })

  const banMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => adminApi.banUser(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] })
      alert('Utilisateur banni avec succès')
    },
  })

  const unbanMutation = useMutation({
    mutationFn: (id: string) => adminApi.unbanUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] })
      alert('Utilisateur débanni avec succès')
    },
  })

  const togglePremiumMutation = useMutation({
    mutationFn: (isPremium: boolean) => adminApi.updateUserPremiumStatus(id!, isPremium),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', id] })
      alert('Statut premium mis à jour avec succès')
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

  const { user, donations, campaigns, kyc } = data

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <a href="/users" className="text-sm text-primary-600 hover:underline">&larr; Retour aux utilisateurs</a>
          <h2 className="text-2xl font-bold text-gray-800 mt-1">Détails de l'utilisateur</h2>
        </div>
        <div className="flex gap-2">
          {user.deletedAt ? (
            <span className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">Supprimé</span>
          ) : user.isActive ? (
            <button
              onClick={() => {
                const reason = prompt('Raison du bannissement :')
                if (reason) banMutation.mutate({ id: user.id, reason })
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Bannir
            </button>
          ) : (
            <button
              onClick={() => unbanMutation.mutate(user.id)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Débannir
            </button>
          )}
        </div>
      </div>

      {/* User info */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={48} className="text-primary-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800">
              {user.firstName || user.lastName ? `${user.firstName} ${user.lastName}` : 'Nom non renseigné'}
            </h3>
            <p className="text-gray-500 mt-1">{user.email}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={16} />
                <span>{user.phone || 'Non renseigné'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar size={16} />
                <span>Inscrit le {new Date(user.createdAt).toLocaleDateString('fr-FR')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className={`px-2 py-1 rounded-full text-xs ${
                  user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {user.isActive ? 'Actif' : 'Banni'}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {user.role}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  user.isPremium ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {user.isPremium ? 'Premium' : 'Standard'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Status Control */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {user.isPremium ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-600 text-white">
                    ⭐ Premium Actif
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-200 text-gray-700">
                    Standard
                  </span>
                )}
              </div>
              <p className="font-semibold text-gray-800">Abonnement Premium</p>
              <p className="text-sm text-gray-600 mt-1">
                {user.isPremium 
                  ? 'Frais de retrait réduits à 3% avec abonnement premium' 
                  : 'Frais de retrait standard à 5%. Passez en Premium pour réduire vos frais à 3%'}
              </p>
            </div>
            <button
              onClick={() => togglePremiumMutation.mutate(!user.isPremium)}
              disabled={togglePremiumMutation.isPending}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                user.isPremium
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              } disabled:opacity-50`}
            >
              {togglePremiumMutation.isPending ? 'Mise à jour...' : user.isPremium ? 'Retirer Premium' : 'Activer Premium'}
            </button>
          </div>
          
          {/* Premium Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-purple-200">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-600">✓</span>
              <span className="text-gray-700">Frais de retrait à 3%</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-600">✓</span>
              <span className="text-gray-700">Support prioritaire</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-green-600">✓</span>
              <span className="text-gray-700">Campagnes mises en avant</span>
            </div>
          </div>
        </div>
      </div>

      {/* KYC Status */}
      {kyc && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Statut KYC</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className={`px-4 py-2 rounded-lg font-medium ${
                kyc.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                kyc.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {kyc.status === 'APPROVED' ? 'APPROUVÉ' :
                 kyc.status === 'REJECTED' ? 'REJETÉ' :
                 kyc.status === 'PENDING' ? 'EN ATTENTE' : kyc.status}
              </span>
              {kyc.reviewedAt && (
                <span className="text-sm text-gray-500">
                  Vérifié le {new Date(kyc.reviewedAt).toLocaleDateString('fr-FR')}
                </span>
              )}
            </div>
            
            {kyc.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700"><strong>Motif de rejet:</strong> {kyc.rejectionReason}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {kyc.idCardType && (
                <div>
                  <p className="text-xs text-gray-500">Type de document</p>
                  <p className="text-sm font-medium text-gray-800">{kyc.idCardType}</p>
                </div>
              )}
              {kyc.idCardNumber && (
                <div>
                  <p className="text-xs text-gray-500">Numéro de document</p>
                  <p className="text-sm font-medium text-gray-800">{kyc.idCardNumber}</p>
                </div>
              )}
              {kyc.fullNameOnDocument && (
                <div>
                  <p className="text-xs text-gray-500">Nom sur le document</p>
                  <p className="text-sm font-medium text-gray-800">{kyc.fullNameOnDocument}</p>
                </div>
              )}
              {kyc.dateOfBirth && (
                <div>
                  <p className="text-xs text-gray-500">Date de naissance</p>
                  <p className="text-sm font-medium text-gray-800">{new Date(kyc.dateOfBirth).toLocaleDateString('fr-FR')}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs text-gray-500 font-medium">Documents soumis</p>
              <div className="flex flex-wrap gap-2">
                {kyc.idCardFrontUrl && (
                  <a
                    href={kyc.idCardFrontUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary-600 hover:underline text-sm bg-blue-50 px-3 py-2 rounded-lg"
                  >
                    <Eye size={14} />
                    Recto
                  </a>
                )}
                {kyc.idCardBackUrl && (
                  <a
                    href={kyc.idCardBackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary-600 hover:underline text-sm bg-blue-50 px-3 py-2 rounded-lg"
                  >
                    <Eye size={14} />
                    Verso
                  </a>
                )}
                {kyc.selfieUrl && (
                  <a
                    href={kyc.selfieUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary-600 hover:underline text-sm bg-blue-50 px-3 py-2 rounded-lg"
                  >
                    <Eye size={14} />
                    Selfie
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Campaigns */}
      {campaigns && campaigns.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FolderKanban size={20} />
            Campagnes ({campaigns.length})
          </h3>
          <div className="space-y-3">
            {campaigns.map((campaign: any) => (
              <div key={campaign.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{campaign.title}</p>
                  <p className="text-sm text-gray-500">
                    {(campaign.currentAmount || 0).toLocaleString()} / {(campaign.targetAmount || 0).toLocaleString()} FCFA
                  </p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full ${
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
      )}

      {/* Donations */}
      {donations && donations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <DollarSign size={20} />
            Dons ({donations.length})
          </h3>
          <div className="space-y-3">
            {donations.map((donation: any) => (
              <div key={donation.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{donation.campaign?.title || 'Campagne supprimée'}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(donation.createdAt).toLocaleDateString('fr-FR')}
                    {donation.isAnonymous && ' • Donateur anonyme'}
                  </p>
                </div>
                <span className="font-semibold text-green-600">
                  +{(donation.amount || 0).toLocaleString()} FCFA
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
