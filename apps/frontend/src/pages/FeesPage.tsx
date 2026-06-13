import React, { useState } from 'react'
import { DollarSign, ChevronDown, ChevronUp } from 'lucide-react'

interface FeeItem {
  title: string
  standard: string
  premium: string
  description: string
}

export const FeesPage: React.FC = () => {
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const donationFees: FeeItem[] = [
    {
      title: 'Frais de Don',
      standard: '200 FCFA + 2%',
      premium: '200 FCFA + 1%',
      description: 'Appliqués automatiquement sur chaque don pour maintenir la plateforme',
    },
  ]

  const withdrawalFees: FeeItem[] = [
    {
      title: 'Frais de Retrait',
      standard: '100 FCFA + 5%',
      premium: '100 FCFA + 3%',
      description: 'Appliqués lors du retrait des fonds collectés',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign size={32} className="text-primary-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Nos Frais</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Transparence totale sur nos tarifs
          </p>
        </div>

        {/* Alert */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-8">
          <p className="text-sm text-blue-900 dark:text-blue-200">
            <strong>Engagement:</strong> Aucun frais caché! Vous verrez le détail complet avant de confirmer votre transaction.
          </p>
        </div>

        {/* Donation Fees Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-6 overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === 'donation' ? null : 'donation')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="text-left">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Frais de Don</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Frais appliqués lorsqu'un utilisateur fait un don
              </p>
            </div>
            {expandedSection === 'donation' ? (
              <ChevronUp size={24} className="text-gray-600 dark:text-gray-400" />
            ) : (
              <ChevronDown size={24} className="text-gray-600 dark:text-gray-400" />
            )}
          </button>

          {expandedSection === 'donation' && (
            <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-6">
              <div className="grid md:grid-cols-2 gap-8 mb-6">
                {/* Standard */}
                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    👤 Utilisateur Standard
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais fixes:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">200 FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais variables:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">2% du don</span>
                    </div>
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-red-600">200 FCFA + 2%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Premium */}
                <div className="p-4 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg bg-yellow-50 dark:bg-yellow-900/10">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    👑 Utilisateur Premium
                    <span className="text-xs bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100 px-2 py-1 rounded">
                      -1%
                    </span>
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais fixes:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">200 FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais variables:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">1% du don</span>
                    </div>
                    <div className="border-t border-yellow-200 dark:border-yellow-700 pt-2 mt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-green-600">200 FCFA + 1%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Example */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  📊 Exemple: Don de 10,000 FCFA
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white mb-2">Standard:</p>
                    <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Frais: 200 + 200 = 400 FCFA</li>
                      <li>Montant reçu: 9,600 FCFA</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white mb-2">Premium:</p>
                    <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Frais: 200 + 100 = 300 FCFA</li>
                      <li>Montant reçu: 9,700 FCFA</li>
                    </ul>
                  </div>
                </div>
                <p className="text-green-600 font-semibold mt-3">
                  ✓ Économisez 100 FCFA en passant à Premium!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Withdrawal Fees Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-6 overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === 'withdrawal' ? null : 'withdrawal')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="text-left">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Frais de Retrait</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Frais appliqués lors du retrait des fonds collectés
              </p>
            </div>
            {expandedSection === 'withdrawal' ? (
              <ChevronUp size={24} className="text-gray-600 dark:text-gray-400" />
            ) : (
              <ChevronDown size={24} className="text-gray-600 dark:text-gray-400" />
            )}
          </button>

          {expandedSection === 'withdrawal' && (
            <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-6">
              <div className="grid md:grid-cols-2 gap-8 mb-6">
                {/* Standard */}
                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    👤 Utilisateur Standard
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais fixes:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">100 FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais variables:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">5% du retrait</span>
                    </div>
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-red-600">100 FCFA + 5%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Premium */}
                <div className="p-4 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg bg-yellow-50 dark:bg-yellow-900/10">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    👑 Utilisateur Premium
                    <span className="text-xs bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100 px-2 py-1 rounded">
                      -2%
                    </span>
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais fixes:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">100 FCFA</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Frais variables:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">3% du retrait</span>
                    </div>
                    <div className="border-t border-yellow-200 dark:border-yellow-700 pt-2 mt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-green-600">100 FCFA + 3%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Example */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  📊 Exemple: Retrait de 50,000 FCFA
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white mb-2">Standard:</p>
                    <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Frais: 100 + 2,500 = 2,600 FCFA</li>
                      <li>Montant reçu: 47,400 FCFA</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white mb-2">Premium:</p>
                    <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Frais: 100 + 1,500 = 1,600 FCFA</li>
                      <li>Montant reçu: 48,400 FCFA</li>
                    </ul>
                  </div>
                </div>
                <p className="text-green-600 font-semibold mt-3">
                  ✓ Économisez 1,000 FCFA en passant à Premium!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Why Fees Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <button
            onClick={() => setExpandedSection(expandedSection === 'why' ? null : 'why')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="text-left">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pourquoi des frais?</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                À quoi servent les frais Givvly?
              </p>
            </div>
            {expandedSection === 'why' ? (
              <ChevronUp size={24} className="text-gray-600 dark:text-gray-400" />
            ) : (
              <ChevronDown size={24} className="text-gray-600 dark:text-gray-400" />
            )}
          </button>

          {expandedSection === 'why' && (
            <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-6">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                      <span className="text-2xl">🔒</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Sécurité</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Nous investissons dans la sécurité de vos données et la prévention de la fraude
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                      <span className="text-2xl">🛠️</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Maintenance</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Pour maintenir, mettre à jour et améliorer continuellement la plateforme
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                      <span className="text-2xl">💳</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Paiements</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Frais des partenaires de paiement et conformité bancaire
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                      <span className="text-2xl">📞</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Support</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Pour offrir un support client réactif 24/7
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Des questions sur nos frais? Contactez-nous à: support@givvly.com</p>
        </div>
      </div>
    </div>
  )
}

export default FeesPage
