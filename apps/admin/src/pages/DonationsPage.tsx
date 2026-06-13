import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { Search, Phone, Mail } from 'lucide-react'

export default function DonationsPage() {
  const [search, setSearch] = useState('')
  const [page] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['donations', page],
    queryFn: async () => {
      const response = await adminApi.getDonations({ page, limit: 50 })
      return response.data
    },
  })

  const donations = data?.donations || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Historique des Dons</h2>
        <span className="text-sm text-gray-500">
          {donations.length} don(s) trouvé(s)
        </span>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par campagne, donateur..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Donations table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campagne</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Donateur</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant brut</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Frais</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant net</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </td>
              </tr>
            ) : donations.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                  Aucun don trouvé
                </td>
              </tr>
            ) : (
              donations.map((donation: any) => (
                <tr key={donation.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{donation.campaign?.title || 'Supprimée'}</p>
                    <a
                      href={`/campaigns/${donation.campaignId}`}
                      className="text-xs text-primary-600 hover:underline"
                    >
                      Voir la campagne
                    </a>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {donation.isAnonymous && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Anonyme</span>
                      )}
                      <span className="text-gray-800">
                        {donation.donorName || donation.donor?.firstName || 'Inconnu'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail size={14} />
                      {donation.donorEmail || donation.donor?.email || 'Non renseigné'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-600">
                      {(donation.amount || 0).toLocaleString()} FCFA
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-orange-600">
                      -{(donation.platformFee || 0).toLocaleString()} FCFA
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-green-600">
                      +{(donation.netAmount || 0).toLocaleString()} FCFA
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      donation.paymentStatus === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                      donation.paymentStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {donation.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-500">
                      {new Date(donation.createdAt).toLocaleDateString('fr-FR')}
                    </span>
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
