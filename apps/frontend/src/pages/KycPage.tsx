import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate, useSearch } from '@tanstack/react-router'

const API_URL = 'http://localhost:3333/api/v1'

export default function KycPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/kyc' })
  const redirectPath = (search as any)?.redirect || '/dashboard'
  
  const [idCardFront, setIdCardFront] = useState<File | null>(null)
  const [idCardBack, setIdCardBack] = useState<File | null>(null)
  const [selfie, setSelfie] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [kycStatus, setKycStatus] = useState<'not_started' | 'pending' | 'verified' | 'rejected' | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [formData, setFormData] = useState({
    idCardType: '',
    idCardNumber: '',
    fullNameOnDocument: '',
    dateOfBirth: '',
  })

  useEffect(() => {
    const loadKycStatus = async () => {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        navigate({ to: '/auth/login' })
        return
      }

      try {
        const response = await axios.get(`${API_URL}/kyc/me`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000,
        })
        setKycStatus(response.data.status)
        setRejectionReason(response.data.rejectionReason || '')
      } catch (err: any) {
        console.error('Error loading KYC status:', err)
      }
    }

    loadKycStatus()
  }, [navigate])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'front' | 'back' | 'selfie') => {
    if (e.target.files) {
      const selectedFile = e.target.files[0]
      
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Seuls les fichiers JPG, PNG, GIF et PDF sont acceptés')
        return
      }

      // Validate file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('La taille du fichier ne doit pas dépasser 5MB')
        return
      }

      setError('')
      if (field === 'front') setIdCardFront(selectedFile)
      else if (field === 'back') setIdCardBack(selectedFile)
      else setSelfie(selectedFile)
    }
  }

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const result = reader.result as string
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = error => reject(error)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!idCardFront) {
      setError('Veuillez sélectionner le recto de votre carte d\'identité')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        navigate({ to: '/auth/login' })
        return
      }

      // Convert files to base64
      const idCardFrontBase64 = await fileToBase64(idCardFront)
      const idCardBackBase64 = idCardBack ? await fileToBase64(idCardBack) : null
      const selfieBase64 = selfie ? await fileToBase64(selfie) : null

      const response = await axios.post(`${API_URL}/kyc`, {
        idCardFront: idCardFrontBase64,
        idCardBack: idCardBackBase64,
        selfie: selfieBase64,
        idCardType: formData.idCardType || null,
        idCardNumber: formData.idCardNumber || null,
        fullNameOnDocument: formData.fullNameOnDocument || null,
        dateOfBirth: formData.dateOfBirth || null,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 60000,
      })

      setSuccess(response.data.message || 'Vérification en cours\nVotre demande de vérification d\'identité (KYC) est en cours de traitement.\n\n⏱️ Veuillez attendre 1 à 2 jours pour la validation de vos documents.\n\nVous serez notifié par email dès que votre identité sera vérifiée. Vous pourrez alors créer des campagnes.')
      setKycStatus('pending')
      setIdCardFront(null)
      setIdCardBack(null)
      setSelfie(null)

      // Clear form
      const inputs = document.querySelectorAll('input[type="file"]')
      inputs.forEach(input => (input as HTMLInputElement).value = '')

      // Redirect after 3 seconds
      setTimeout(() => {
        navigate({ to: redirectPath })
      }, 3000)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de l\'upload du document')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Vérification d'Identité (KYC)</h1>
            <p className="text-slate-600">
              Pour retirer vos fonds, nous devons vérifier votre identité. Cela prend généralement 24-48 heures.
            </p>
          </div>

          {/* Status boxes */}
          {kycStatus === 'pending' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="text-yellow-600 mt-0.5">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-900">Demande en attente de validation</h3>
                  <p className="text-yellow-800 text-sm mt-1">
                    Votre document a été reçu. Notre équipe l'examinera dans les 24-48 heures.
                  </p>
                </div>
              </div>
            </div>
          )}

          {kycStatus === 'verified' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="text-green-600 mt-0.5">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-green-900">Vérification approuvée ✓</h3>
                  <p className="text-green-800 text-sm mt-1">
                    Votre identité a été vérifiée avec succès. Vous pouvez maintenant retirer vos fonds.
                  </p>
                </div>
              </div>
            </div>
          )}

          {kycStatus === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="text-red-600 mt-0.5">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-red-900">Vérification rejetée</h3>
                  {rejectionReason && (
                    <p className="text-red-800 text-sm mt-1">
                      <strong>Raison:</strong> {rejectionReason}
                    </p>
                  )}
                  <p className="text-red-800 text-sm mt-2">
                    Veuillez soumettre un nouveau document.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* KYC already verified message */}
          {kycStatus === 'verified' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
              <div className="flex items-start gap-3">
                <div className="text-green-600 mt-0.5">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-green-900 text-lg">KYC déjà validé avec succès</h3>
                  <p className="text-green-800 text-sm mt-2">
                    Votre identité a déjà été vérifiée. Vous pouvez maintenant créer des campagnes et effectuer des retraits.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-700 whitespace-pre-line">{success}</p>
              <p className="text-green-600 text-sm mt-2">Vous serez redirigé automatiquement dans quelques secondes...</p>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {/* Form - only show if not verified */}
          {kycStatus !== 'verified' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Documents d'identité</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Veuillez télécharger les photos de votre carte d'identité (recto et verso) ainsi qu'une selfie.
                </p>

                {/* Recto */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Recto de la carte d'identité *</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer">
                    <input
                      id="idCardFront-input"
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.pdf"
                      onChange={(e) => handleFileChange(e, 'front')}
                      className="hidden"
                    />
                    <label htmlFor="idCardFront-input" className="cursor-pointer block">
                      <svg className="w-10 h-10 mx-auto text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-slate-700 font-medium text-sm">
                        {idCardFront ? idCardFront.name : 'Cliquez pour sélectionner'}
                      </p>
                      <p className="text-slate-500 text-xs mt-1">JPG, PNG, GIF ou PDF (Max 5MB)</p>
                    </label>
                  </div>
                </div>

                {/* Verso */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Verso de la carte d'identité (optionnel)</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer">
                    <input
                      id="idCardBack-input"
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.pdf"
                      onChange={(e) => handleFileChange(e, 'back')}
                      className="hidden"
                    />
                    <label htmlFor="idCardBack-input" className="cursor-pointer block">
                      <svg className="w-10 h-10 mx-auto text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-slate-700 font-medium text-sm">
                        {idCardBack ? idCardBack.name : 'Cliquez pour sélectionner'}
                      </p>
                      <p className="text-slate-500 text-xs mt-1">JPG, PNG, GIF ou PDF (Max 5MB)</p>
                    </label>
                  </div>
                </div>

                {/* Selfie */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Selfie (optionnel)</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer">
                    <input
                      id="selfie-input"
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.pdf"
                      onChange={(e) => handleFileChange(e, 'selfie')}
                      className="hidden"
                    />
                    <label htmlFor="selfie-input" className="cursor-pointer block">
                      <svg className="w-10 h-10 mx-auto text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-slate-700 font-medium text-sm">
                        {selfie ? selfie.name : 'Cliquez pour sélectionner'}
                      </p>
                      <p className="text-slate-500 text-xs mt-1">JPG, PNG, GIF ou PDF (Max 5MB)</p>
                    </label>
                  </div>
                </div>
              </div>

              {/* Informations supplémentaires */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900">Informations du document (optionnel)</h3>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type de document</label>
                  <select
                    value={formData.idCardType}
                    onChange={(e) => setFormData({ ...formData, idCardType: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner...</option>
                    <option value="cni">Carte Nationale d'Identité</option>
                    <option value="passport">Passeport</option>
                    <option value="driving_license">Permis de conduire</option>
                    <option value="other">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Numéro du document</label>
                  <input
                    type="text"
                    value={formData.idCardNumber}
                    onChange={(e) => setFormData({ ...formData, idCardNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Numéro sur le document"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet sur le document</label>
                  <input
                    type="text"
                    value={formData.fullNameOnDocument}
                    onChange={(e) => setFormData({ ...formData, fullNameOnDocument: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nom tel qu'il apparaît sur le document"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date de naissance</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !idCardFront}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Téléchargement...' : 'Soumettre les documents'}
              </button>
            </form>
          )}

          {/* Next steps */}
          {kycStatus === 'verified' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="font-semibold text-blue-900 mb-3">Prochaines étapes</h3>
              <ol className="list-decimal list-inside text-blue-800 space-y-2">
                <li>Allez à la page <strong>Retrait</strong></li>
                <li>Choisissez le mode de retrait (Anonyme ou Identifié)</li>
                <li>Entrez vos informations et le montant</li>
                <li>Validez avec le code envoyé par email</li>
                <li>Les fonds seront transférés dans le délai estimé</li>
              </ol>
              <button
                onClick={() => navigate({ to: redirectPath })}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                {redirectPath === '/campaigns/create' ? 'Créer une campagne' : 'Aller à Retrait'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
