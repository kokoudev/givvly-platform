/**
 * Payment Status Component
 * Displays payment/withdrawal status with tracking
 */

import { useEffect, useState } from 'react'
import { Clock, CheckCircle, AlertCircle, Loader } from 'lucide-react'

export interface PaymentStatus {
  reference: string
  amount: number
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  paymentMethod?: string
  customerName?: string
  createdAt: string
  completedAt?: string
  fees?: number
}

export interface WithdrawalStatus {
  tokenPay: string
  amount: number
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  phone: string
  method: string
  createdAt: string
  completedAt?: string
  estimatedDelay?: string
}

interface PaymentStatusComponentProps {
  type: 'payment' | 'withdrawal'
  status: PaymentStatus | WithdrawalStatus
  onCancel?: () => void
}

const statusLabels = {
  pending: { label: 'En attente', color: 'bg-yellow-50', textColor: 'text-yellow-700', icon: Clock },
  processing: { label: 'En cours', color: 'bg-blue-50', textColor: 'text-blue-700', icon: Loader },
  completed: { label: 'Complété', color: 'bg-green-50', textColor: 'text-green-700', icon: CheckCircle },
  failed: { label: 'Échoué', color: 'bg-red-50', textColor: 'text-red-700', icon: AlertCircle },
  cancelled: { label: 'Annulé', color: 'bg-gray-50', textColor: 'text-gray-700', icon: AlertCircle },
}

export function PaymentStatusComponent({
  type,
  status,
  onCancel,
}: PaymentStatusComponentProps) {
  const [refreshing, setRefreshing] = useState(false)
  const statusInfo = statusLabels[status.status]
  const StatusIcon = statusInfo.icon

  const handleRefresh = async () => {
    setRefreshing(true)
    // Trigger refresh
    if (onCancel) {
      setTimeout(() => setRefreshing(false), 1000)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className={`rounded-lg border-2 p-6 ${statusInfo.color}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <StatusIcon className={`h-6 w-6 ${statusInfo.textColor}`} />
          <div>
            <h3 className={`text-lg font-semibold ${statusInfo.textColor}`}>
              {statusInfo.label}
            </h3>
            <p className="text-sm text-gray-600">
              {type === 'payment' ? 'Paiement' : 'Retrait'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold">{status.amount} XOF</p>
          <p className="text-xs text-gray-600">
            {type === 'payment'
              ? (status as PaymentStatus).reference
              : (status as WithdrawalStatus).tokenPay}
          </p>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4 text-sm">
        {type === 'payment' && (
          <>
            <div className="flex justify-between">
              <span className="text-gray-600">Méthode:</span>
              <span className="font-medium">
                {(status as PaymentStatus).paymentMethod || 'N/A'}
              </span>
            </div>
            {(status as PaymentStatus).fees && (
              <div className="flex justify-between">
                <span className="text-gray-600">Frais:</span>
                <span className="font-medium">{(status as PaymentStatus).fees} XOF</span>
              </div>
            )}
            {(status as PaymentStatus).customerName && (
              <div className="flex justify-between">
                <span className="text-gray-600">Client:</span>
                <span className="font-medium">{(status as PaymentStatus).customerName}</span>
              </div>
            )}
          </>
        )}

        {type === 'withdrawal' && (
          <>
            <div className="flex justify-between">
              <span className="text-gray-600">Téléphone:</span>
              <span className="font-mono">{(status as WithdrawalStatus).phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Opérateur:</span>
              <span className="font-medium">{(status as WithdrawalStatus).method}</span>
            </div>
            {(status as WithdrawalStatus).estimatedDelay && (
              <div className="flex justify-between">
                <span className="text-gray-600">Délai estimé:</span>
                <span className="font-medium">
                  {(status as WithdrawalStatus).estimatedDelay}
                </span>
              </div>
            )}
          </>
        )}

        <div className="flex justify-between border-t pt-2">
          <span className="text-gray-600">Créé:</span>
          <span className="text-xs">{formatDate(status.createdAt)}</span>
        </div>

        {status.completedAt && (
          <div className="flex justify-between">
            <span className="text-gray-600">Complété:</span>
            <span className="text-xs">{formatDate(status.completedAt)}</span>
          </div>
        )}
      </div>

      {/* Status message */}
      <div className="mb-4 rounded bg-white bg-opacity-50 p-3 text-sm">
        {status.status === 'pending' && (
          <p>
            {type === 'payment'
              ? 'Votre paiement est en attente de confirmation. Merci de votre patience.'
              : 'Votre demande de retrait est en cours de traitement.'}
          </p>
        )}
        {status.status === 'processing' && (
          <p>
            {type === 'payment'
              ? 'Votre paiement est en cours de traitement par le fournisseur.'
              : 'Votre retrait est en cours de traitement.'}
          </p>
        )}
        {status.status === 'completed' && (
          <p>
            {type === 'payment'
              ? 'Merci pour votre donation! Le paiement a été reçu.'
              : 'Votre retrait a été complété avec succès. Vérifiez votre téléphone.'}
          </p>
        )}
        {status.status === 'failed' && (
          <p className="text-red-700">
            {type === 'payment'
              ? 'Le paiement a échoué. Veuillez réessayer.'
              : 'Le retrait a échoué. Veuillez contacter le support.'}
          </p>
        )}
        {status.status === 'cancelled' && (
          <p className="text-gray-700">
            {type === 'payment'
              ? 'Le paiement a été annulé.'
              : 'Le retrait a été annulé.'}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex-1 rounded bg-gray-600 px-3 py-2 text-white hover:bg-gray-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
        >
          {refreshing && <Loader className="h-4 w-4 animate-spin" />}
          Rafraîchir
        </button>

        {status.status === 'pending' && onCancel && (
          <button
            onClick={onCancel}
            className="flex-1 rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
          >
            Annuler
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Payment History Component
 * Shows list of recent payments/withdrawals
 */

interface PaymentHistoryProps {
  type: 'payments' | 'withdrawals'
  items: (PaymentStatus | WithdrawalStatus)[]
  loading?: boolean
  onRetry?: (id: string) => void
}

export function PaymentHistory({ type, items, loading, onRetry }: PaymentHistoryProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 p-8 text-center">
        <p className="text-gray-600">
          {type === 'payments' ? 'Aucun paiement' : 'Aucun retrait'} pour le moment.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const statusInfo = statusLabels[item.status]
        const StatusIcon = statusInfo.icon
        const isPayment = type === 'payments'
        const id = isPayment
          ? (item as PaymentStatus).reference
          : (item as WithdrawalStatus).tokenPay

        return (
          <div key={id} className="flex items-center gap-4 rounded-lg border border-gray-200 p-4">
            <StatusIcon className={`h-6 w-6 flex-shrink-0 ${statusInfo.textColor}`} />

            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900">
                {item.amount} XOF
                {isPayment && ` - ${(item as PaymentStatus).customerName || 'Anonyme'}`}
                {!isPayment && ` - ${(item as WithdrawalStatus).phone}`}
              </p>
              <p className="text-sm text-gray-600">
                {formatDate(item.createdAt)}
              </p>
            </div>

            <div className="text-right flex-shrink-0">
              <p className={`text-sm font-medium ${statusInfo.textColor}`}>
                {statusInfo.label}
              </p>
              <p className="text-xs text-gray-600 font-mono">{id}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
