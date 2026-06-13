import React, { useState } from 'react'
import { AlertCircle, Info } from 'lucide-react'

interface FeeBreakdownProps {
  amount: number
  isPremium?: boolean
  isDonation?: boolean
}

export const FeeBreakdown: React.FC<FeeBreakdownProps> = ({ amount, isPremium = false, isDonation = true }) => {
  const [showDetails, setShowDetails] = useState(false)

  // Donation fees: 200 FCFA fixed + percentage (2% standard, 1% premium)
  const donationFixedFee = 200
  const donationPercentage = isPremium ? 0.01 : 0.02
  const donationVariableFee = amount * donationPercentage
  const donationTotalFee = donationFixedFee + donationVariableFee
  const donationNetAmount = amount - donationTotalFee

  // Withdrawal fees: 100 FCFA fixed + percentage (5% standard, 3% premium)
  const withdrawalFixedFee = 100
  const withdrawalPercentage = isPremium ? 0.03 : 0.05
  const withdrawalVariableFee = amount * withdrawalPercentage
  const withdrawalTotalFee = withdrawalFixedFee + withdrawalVariableFee
  const withdrawalNetAmount = amount - withdrawalTotalFee

  const fees = isDonation
    ? { fixed: donationFixedFee, variable: donationVariableFee, total: donationTotalFee, net: donationNetAmount }
    : { fixed: withdrawalFixedFee, variable: withdrawalVariableFee, total: withdrawalTotalFee, net: withdrawalNetAmount }

  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Info size={20} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="flex-grow">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            Détail des frais
            {isPremium && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">PREMIUM</span>}
          </h4>

          <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex justify-between">
              <span>Montant saisi:</span>
              <span className="font-semibold">{amount.toLocaleString()} FCFA</span>
            </div>

            <div className="border-t border-blue-200 dark:border-blue-700 pt-2 mt-2">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Frais fixes ({isDonation ? 'plateforme' : 'retrait'}):</span>
                <span className="text-red-600">-{fees.fixed.toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400 mt-1">
                <span>Frais variables ({isDonation ? (isPremium ? '1%' : '2%') : (isPremium ? '3%' : '5%')}):</span>
                <span className="text-red-600">-{fees.variable.toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between font-semibold text-red-600 mt-1">
                <span>Total frais:</span>
                <span>-{fees.total.toLocaleString()} FCFA</span>
              </div>
            </div>

            <div className="border-t border-blue-200 dark:border-blue-700 pt-2 mt-2">
              <div className="flex justify-between font-bold text-lg text-green-600">
                <span>{isDonation ? 'Montant versé à la campagne:' : 'Montant reçu :'}</span>
                <span>+{fees.net.toLocaleString()} FCFA</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowDetails(!showDetails)}
            className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            {showDetails ? 'Masquer les détails' : 'Comment ça marche?'}
          </button>

          {showDetails && (
            <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded border border-blue-100 dark:border-blue-900 text-xs text-gray-600 dark:text-gray-400">
              <p className="font-semibold mb-2">Comment sont calculés les frais:</p>
              {isDonation ? (
                <>
                  <p>• <strong>Frais fixes:</strong> 200 FCFA pour chaque don (frais de plateforme)</p>
                  <p>• <strong>Frais variables:</strong> {isPremium ? '1%' : '2%'} du montant du don</p>
                  <p className="mt-2">
                    Ces frais nous permettent de maintenir la plateforme, sécuriser les transactions et fournir un support client.
                  </p>
                </>
              ) : (
                <>
                  <p>• <strong>Frais fixes:</strong> 100 FCFA pour chaque retrait</p>
                  <p>• <strong>Frais variables:</strong> {isPremium ? '3%' : '5%'} du montant retiré</p>
                  <p className="mt-2">
                    Ces frais couvrent le traitement des paiements et les frais bancaires.
                  </p>
                  {!isPremium && (
                    <p className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-200 dark:border-yellow-800">
                      💡 Conseil: Passez à <strong>Premium</strong> pour réduire vos frais de retrait à 3%!
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
