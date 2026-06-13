import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { CheckCircle, XCircle } from 'lucide-react'

export default function KYCPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['kyc-pending'],
    queryFn: async () => {
      const response = await adminApi.getPendingKYC()
      return response.data
    },
  })

  const { data: verifiedData } = useQuery({
    queryKey: ['kyc-verified'],
    queryFn: async () => {
      const response = await adminApi.getVerifiedKYC()
      return response.data
    },
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveKYC(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kyc-pending'] })
      queryClient.invalidateQueries({ queryKey: ['kyc-verified'] })
      alert('KYC approuvé avec succès')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (id: string) => {
      const reason = prompt('Raison du rejet :')
      if (reason) return adminApi.rejectKYC(id, reason)
      return Promise.reject('Annulé')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kyc-pending'] })
      queryClient.invalidateQueries({ queryKey: ['kyc-verified'] })
      alert('KYC rejeté')
    },
  })

  const kycDocuments = data?.kycDocuments || []
  const verifiedKycDocuments = verifiedData?.kycDocuments || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Vérifications KYC en attente</h2>
        <span className="text-sm text-gray-500">
          {kycDocuments.length} document(s) en attente
        </span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : kycDocuments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Aucun KYC en attente</h3>
          <p className="text-gray-500">Tous les documents ont été traités</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {kycDocuments.map((kyc: any) => (
            <div key={kyc.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800">{kyc.user?.email}</h3>
                  <p className="text-sm text-gray-500">
                    {kyc.user?.firstName} {kyc.user?.lastName}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                  EN ATTENTE
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <p className="text-xs text-gray-500">Type de document</p>
                  <p className="text-sm font-medium text-gray-800">{kyc.idCardType || 'Non spécifié'}</p>
                </div>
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

              <div className="space-y-3 mb-4">
                <p className="text-xs text-gray-500 font-medium">Documents</p>
                <div className="grid grid-cols-2 gap-2">
                  {kyc.idCardFrontUrl && (
                    <div className="relative group">
                      <img
                        src={kyc.idCardFrontUrl}
                        alt="Recto de la carte"
                        className="w-full h-32 object-cover rounded-lg cursor-pointer border border-gray-200"
                        onClick={() => window.open(kyc.idCardFrontUrl, '_blank')}
                      />
                      <p className="text-xs text-gray-500 mt-1 text-center">Recto de la carte</p>
                    </div>
                  )}
                  {kyc.idCardBackUrl && (
                    <div className="relative group">
                      <img
                        src={kyc.idCardBackUrl}
                        alt="Verso de la carte"
                        className="w-full h-32 object-cover rounded-lg cursor-pointer border border-gray-200"
                        onClick={() => window.open(kyc.idCardBackUrl, '_blank')}
                      />
                      <p className="text-xs text-gray-500 mt-1 text-center">Verso de la carte</p>
                    </div>
                  )}
                  {kyc.selfieUrl && (
                    <div className="relative group col-span-2">
                      <img
                        src={kyc.selfieUrl}
                        alt="Selfie"
                        className="w-full h-40 object-cover rounded-lg cursor-pointer border border-gray-200"
                        onClick={() => window.open(kyc.selfieUrl, '_blank')}
                      />
                      <p className="text-xs text-gray-500 mt-1 text-center">Selfie</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => approveMutation.mutate(kyc.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <CheckCircle size={16} />
                  Approuver
                </button>
                <button
                  onClick={() => rejectMutation.mutate(kyc.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  <XCircle size={16} />
                  Rejeter
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Historique des KYC vérifiés */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800">Historique des KYC traités</h3>
          <span className="text-sm text-gray-500">
            {verifiedKycDocuments.length} document(s) traité(s)
          </span>
        </div>

        {verifiedKycDocuments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <p className="text-gray-500">Aucun KYC traité pour le moment</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Utilisateur</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Statut</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Date de traitement</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Documents</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {verifiedKycDocuments.map((kyc: any) => (
                  <tr key={kyc.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="font-medium text-gray-800">
                        {kyc.user?.firstName} {kyc.user?.lastName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{kyc.user?.email}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        kyc.status === 'VERIFIED' || kyc.status === 'APPROVED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {kyc.status === 'VERIFIED' || kyc.status === 'APPROVED' ? 'Vérifié' : 'Rejeté'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {kyc.reviewedAt ? new Date(kyc.reviewedAt).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {kyc.idCardFrontUrl && (
                          <img
                            src={kyc.idCardFrontUrl}
                            alt="ID"
                            className="w-12 h-12 object-cover rounded cursor-pointer"
                            onClick={() => window.open(kyc.idCardFrontUrl, '_blank')}
                          />
                        )}
                        {kyc.selfieUrl && (
                          <img
                            src={kyc.selfieUrl}
                            alt="Selfie"
                            className="w-12 h-12 object-cover rounded cursor-pointer"
                            onClick={() => window.open(kyc.selfieUrl, '_blank')}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
