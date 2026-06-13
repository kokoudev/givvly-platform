import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../lib/api'
import { CheckCircle, AlertTriangle } from 'lucide-react'

export default function ReportsPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const response = await adminApi.getReports()
      return response.data
    },
  })

  const resolveMutation = useMutation({
    mutationFn: ({ id, resolution, note }: { id: string; resolution: string; note: string }) =>
      adminApi.resolveReport(id, resolution, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] })
      alert('Signalement résolu')
    },
  })

  const reports = data?.reports || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Signalements</h2>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Aucun signalement</h3>
          <p className="text-gray-500">Tout est en ordre sur la plateforme</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report: any) => (
            <div key={report.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    report.status === 'RESOLVED' ? 'bg-green-100' : 'bg-yellow-100'
                  }`}>
                    {report.status === 'RESOLVED' ? (
                      <CheckCircle size={20} className="text-green-600" />
                    ) : (
                      <AlertTriangle size={20} className="text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      Signalement par {report.reporter?.email || 'Utilisateur supprimé'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {new Date(report.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full ${
                  report.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {report.status}
                </span>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-gray-700">
                  <strong>Reason:</strong> {report.reason || 'Aucune raison fournie'}
                </p>
                {report.description && (
                  <p className="text-sm text-gray-700 mt-2">
                    <strong>Description:</strong> {report.description}
                  </p>
                )}
              </div>

              {report.campaign && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500">Campagne signalée</p>
                  <a href={`/campaigns/${report.campaign.id}`} className="text-primary-600 hover:underline">
                    {report.campaign.title}
                  </a>
                </div>
              )}

              {report.status !== 'RESOLVED' && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Note admin (optionnel)"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    id={`note-${report.id}`}
                  />
                  <button
                    onClick={() => {
                      const note = (document.getElementById(`note-${report.id}`) as HTMLInputElement)?.value || ''
                      resolveMutation.mutate({ id: report.id, resolution: 'RESOLVED', note })
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Marquer comme résolu
                  </button>
                </div>
              )}

              {report.adminNote && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Note admin:</strong> {report.adminNote}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
