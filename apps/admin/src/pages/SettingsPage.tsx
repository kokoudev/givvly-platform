import { useState } from 'react'
import { Bell, Key, Mail, Shield, Save, RefreshCw, Database, Download, Upload } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import axios from 'axios'

export default function SettingsPage() {
  const [adminEmail, setAdminEmail] = useState('admin@givvly.com')
  const [autoPasswordChange, setAutoPasswordChange] = useState(true)
  const [notifications, setNotifications] = useState({
    newCampaign: true,
    newKYC: true,
    newReport: true,
    largeDonation: true,
  })

  const notificationLabels = {
    newCampaign: 'Nouvelle campagne',
    newKYC: 'Nouveau KYC en attente',
    newReport: 'Nouveau signalement',
    largeDonation: 'Don important (>100000 FCFA)',
  } as const
  const [lastPassword, setLastPassword] = useState<{
    password: string
    code: string
    validUntil: string
  } | null>(null)

  // Rotation mot de passe
  const rotatePasswordMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('admin_token')
      const response = await axios.post('/api/v1/admin/rotate-password', {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      return response.data
    },
    onSuccess: (data) => {
      setLastPassword({
        password: data.tempPassword,
        code: data.recoveryCode,
        validUntil: data.validUntil,
      })
      alert('✅ Mot de passe roté avec succès ! Vérifiez les nouveaux identifiants ci-dessous.')
    },
    onError: () => {
      alert('❌ Erreur lors de la rotation du mot de passe')
    },
  })

  // Backup
  const createBackupMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('admin_token')
      const response = await axios.post('/api/v1/admin/backups/create', {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      return response.data
    },
    onSuccess: () => {
      alert('✅ Backup créé avec succès !')
    },
    onError: () => {
      alert('❌ Erreur lors de la création du backup')
    },
  })

  const handleSave = () => {
    alert('Paramètres sauvegardés')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Paramètres d'administration</h2>
      </div>

      {/* Security settings */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Shield size={20} className="text-primary-600" />
          Sécurité & Rotation IA
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <div>
              <p className="font-medium text-gray-800">Changement automatique du mot de passe</p>
              <p className="text-sm text-gray-500">Rotation mensuelle avec IA Hugging Face + email</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoPasswordChange}
                onChange={(e) => setAutoPasswordChange(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <div>
              <p className="font-medium text-gray-800">Email de récupération</p>
              <p className="text-sm text-gray-500">Reçoit le nouveau mot de passe généré par IA</p>
            </div>
            <div className="flex items-center gap-2">
              <Mail size={16} className="text-gray-400" />
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Rotation manuelle */}
          <div className="py-3">
            <button
              onClick={() => rotatePasswordMutation.mutate()}
              disabled={rotatePasswordMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              <RefreshCw size={16} className={rotatePasswordMutation.isPending ? 'animate-spin' : ''} />
              {rotatePasswordMutation.isPending ? 'Génération en cours...' : 'Changer le mot de passe maintenant (IA)'}
            </button>
          </div>

          {/* Afficher le nouveau mot de passe */}
          {lastPassword && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-3">🔑 Nouveaux identifiants</h4>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-green-600">Mot de passe:</span>
                  <code className="ml-2 px-2 py-1 bg-white rounded border border-green-300 font-mono text-green-900">
                    {lastPassword.password}
                  </code>
                </div>
                <div>
                  <span className="text-sm text-green-600">Code de récupération:</span>
                  <code className="ml-2 px-2 py-1 bg-white rounded border border-green-300 font-mono text-green-900">
                    {lastPassword.code}
                  </code>
                </div>
                <div>
                  <span className="text-sm text-green-600">Valable jusqu'au:</span>
                  <span className="ml-2 text-green-900">{lastPassword.validUntil}</span>
                </div>
              </div>
              <p className="text-xs text-green-600 mt-3">
                ⚠️ Notez ces informations ! Elles ne seront affichées qu'une seule fois.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Backup settings */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Database size={20} className="text-primary-600" />
          Backup de la base de données
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <div>
              <p className="font-medium text-gray-800">Backup automatique mensuel</p>
              <p className="text-sm text-gray-500">Backup créé avant chaque rotation de mot de passe</p>
            </div>
            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">Actif</span>
          </div>

          <div className="py-3 flex gap-2">
            <button
              onClick={() => createBackupMutation.mutate()}
              disabled={createBackupMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              <Download size={16} />
              {createBackupMutation.isPending ? 'Backup en cours...' : 'Créer un backup maintenant'}
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              <Upload size={16} />
              Restaurer un backup
            </button>
          </div>

          {/* Liste des backups */}
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Derniers backups</p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center justify-between">
                <span>givvly-backup-2026-05-18.sql</span>
                <span className="text-xs text-gray-400">2.4 MB • 18/05/2026</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Notifications settings */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Bell size={20} className="text-primary-600" />
          Notifications
        </h3>
        <div className="space-y-3">
          {(Object.entries(notifications) as [keyof typeof notifications, boolean][]).map(([key, enabled]) => (
            <div key={key} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <p className="font-medium text-gray-800">{notificationLabels[key]}</p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => setNotifications(prev => ({ ...prev, [key]: !prev[key] }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* API Keys */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Key size={20} className="text-primary-600" />
          Clés API
        </h3>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">Hugging Face API (LLM)</p>
            <p className="text-xs text-gray-500 mb-2">Statut: <span className="text-green-600">Configuré</span></p>
            <p className="text-xs text-gray-400">Génération mots de passe + descriptions campagnes</p>
          </div>
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold"
        >
          <Save size={18} />
          Enregistrer les paramètres
        </button>
      </div>
    </div>
  )
}
