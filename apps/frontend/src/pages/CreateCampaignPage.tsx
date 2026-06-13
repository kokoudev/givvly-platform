import { Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

export const CreateCampaignPage: React.FC = () => {
  const navigate = useNavigate()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [kycStatus, setKycStatus] = useState<'VERIFIED' | 'PENDING' | 'REJECTED' | 'NOT_STARTED' | 'verified' | 'pending' | 'rejected' | 'not_started' | null>(null)

  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    description: '',
    category: 'education',
  })
  const [campaignImages, setCampaignImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [uploadingImages, setUploadingImages] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    console.log('=== DEBUG INFO ===')
    console.log('Token exists:', !!token)
    console.log('Token value:', token?.substring(0, 30) + '...')
    
    if (!token) {
      console.log('❌ No token found - User is NOT logged in')
      alert('Vous n\'êtes pas connecté. Veuillez vous connecter d\'abord.')
      navigate({ to: '/auth/login', search: { redirect: '/campaigns/create' } })
      return
    }

    console.log('✅ Token found - User is logged in')
    console.log('Fetching user profile...')
    
    // First verify authentication with profile endpoint
    axios.get(`${API_URL}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 60000,
    })
    .then((profileResponse) => {
      const user = profileResponse.data.user
      console.log('✅ Profile fetched successfully:', user)
      
      // Check KYC status from user profile
      const status = user.kycStatus || 'NOT_STARTED'
      console.log('📋 KYC Status:', status)
      console.log('👤 User data:', JSON.stringify(user, null, 2))
      setKycStatus(status)
      
      // Redirect to KYC page if not started
      if (status === 'not_started' || status === 'NOT_STARTED') {
        console.log('🔓 Redirecting to KYC page (status: NOT_STARTED)')
        navigate({ to: '/kyc', search: { redirect: '/campaigns/create' } })
        return
      }
      
      // Don't show KYC form if already verified
      if (status === 'verified' || status === 'VERIFIED') {
        console.log('✅ User is verified - showing campaign form')
        setIsAuthenticated(true)
      }
      setLoading(false)
    })
    .catch((error) => {
      console.error('❌ Authentication error:', error)
      console.error('Error details:', error.response?.data)
      alert('Erreur d\'authentification: ' + (error.response?.data?.message || error.message))
      localStorage.removeItem('auth_token')
      navigate({ to: '/auth/login', search: { redirect: '/campaigns/create' } })
    })
  }, [navigate])

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    if (campaignImages.length + files.length > 4) {
      setError('Maximum 4 images autorisées')
      return
    }

    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)
      const isValidSize = file.size <= 5 * 1024 * 1024 // 5MB
      return isValidType && isValidSize
    })

    if (validFiles.length !== files.length) {
      setError('Certains fichiers sont invalides (max 5MB, JPG/PNG/GIF/WEBP uniquement)')
      return
    }

    setCampaignImages([...campaignImages, ...validFiles])

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string])
      }
      reader.readAsDataURL(file)
    })

    setError('')
  }

  const removeImage = (index: number) => {
    setCampaignImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const uploadImages = async (campaignId: string): Promise<string[]> => {
    if (campaignImages.length === 0) return []

    setUploadingImages(true)
    const token = localStorage.getItem('auth_token')

    const formData = new FormData()
    formData.append('campaignId', campaignId)
    campaignImages.forEach(file => {
      formData.append('images', file)
    })

    try {
      const response = await axios.post(`${API_URL}/cloudflare/upload-campaign-images`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000,
      })

      return response.data.urls || []
    } catch (err: any) {
      console.error('Image upload error:', err)
      throw new Error('Erreur lors de l\'upload des images')
    } finally {
      setUploadingImages(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const token = localStorage.getItem('auth_token')

      // First create campaign
      const response = await axios.post(`${API_URL}/campaigns`, {
        title: formData.title,
        targetAmount: parseFloat(formData.targetAmount),
        description: formData.description,
        category: formData.category,
        targetCurrency: 'XOF',
      }, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 60000, // 1 minute
      })

      const campaignId = response.data.campaign.id

      // Then upload images if any
      if (campaignImages.length > 0) {
        const imageUrls = await uploadImages(campaignId)

        // Update campaign with image URLs
        await axios.put(`${API_URL}/campaigns/${campaignId}`, {
          imagesUrls: JSON.stringify(imageUrls),
        }, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000,
        })
      }

      navigate({ to: `/campaigns/${campaignId}` })
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Erreur lors de la création de la campagne')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-900"></div>
      </div>
    )
  }

  console.log('Rendering - kycStatus:', kycStatus, 'isAuthenticated:', isAuthenticated)

  // KYC not verified - show waiting message
  if (kycStatus !== 'VERIFIED' && kycStatus !== 'verified') {
    console.log('Showing KYC status message for:', kycStatus)
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-900">
        <section className="container-max-md py-12 sm:py-16">
          <div className="card p-6 sm:p-8 max-w-2xl mx-auto">
            {(kycStatus === 'PENDING' || kycStatus === 'pending') && (
              <div className="text-center">
                <div className="mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                    <svg className="w-8 h-8 text-yellow-600 dark:text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <h1 className="text-3xl font-bold text-navy-900 dark:text-white mb-4">
                  Vérification en cours
                </h1>
                <p className="text-lg text-slate-600 dark:text-navy-300 mb-6">
                  Votre demande de vérification d'identité (KYC) est en cours de traitement.
                </p>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-8">
                  <p className="text-blue-900 dark:text-blue-300">
                    ⏱️ Veuillez attendre <strong>1 à 2 jours</strong> pour la validation de vos documents.
                  </p>
                </div>
                <p className="text-sm text-slate-500 dark:text-navy-400 mb-6">
                  Vous serez notifié par email dès que votre identité sera vérifiée. Vous pourrez alors créer des campagnes.
                </p>
              </div>
            )}
            
            {(kycStatus === 'REJECTED' || kycStatus === 'rejected') && (
              <div className="text-center">
                <div className="mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30">
                    <svg className="w-8 h-8 text-red-600 dark:text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                </div>
                <h1 className="text-3xl font-bold text-navy-900 dark:text-white mb-4">
                  Vérification rejetée
                </h1>
                <p className="text-lg text-slate-600 dark:text-navy-300 mb-6">
                  Malheureusement, votre demande de vérification d'identité a été rejetée.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900">
      <section className="container-max-md py-12 sm:py-16">
        <div className="mb-8">
          <Link
            to="/campaigns"
            className="inline-flex items-center text-sm font-medium text-navy-600 hover:text-navy-900 dark:text-navy-300 dark:hover:text-white transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour aux campagnes
          </Link>
        </div>

        <div className="card p-6 sm:p-8">
          <div className="mb-8">
            <span className="badge-base mb-4 bg-gold-100 text-gold-900 dark:bg-gold-900/30 dark:text-gold-300">
              Assistant IA prêt
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
              Créer une campagne
            </h1>
            <p className="mt-3 text-base text-slate-600 dark:text-navy-300">
              Lancez votre collecte avec un formulaire simple, clair et prêt pour Mobile Money.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-5">
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-900 dark:text-white">Titre du projet</span>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="École solidaire à Dakar"
                className="input-base"
                required
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-900 dark:text-white">Objectif (FCFA)</span>
              <input
                type="number"
                value={formData.targetAmount}
                onChange={(e) => setFormData({...formData, targetAmount: e.target.value})}
                placeholder="1000000"
                className="input-base"
                required
                min="10000"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-900 dark:text-white">Catégorie</span>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="input-base"
                required
              >
                <option value="education">Éducation</option>
                <option value="health">Santé</option>
                <option value="environment">Environnement</option>
                <option value="social">Social</option>
                <option value="emergency">Urgence</option>
                <option value="other">Autre</option>
              </select>
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-900 dark:text-white">Description</span>
              <textarea
                rows={6}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Expliquez votre besoin, votre impact et comment les dons seront utilisés."
                className="input-base resize-none"
                required
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                Photos de la campagne (max 4)
              </span>
              <div className="space-y-3">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleImageSelect}
                  disabled={campaignImages.length >= 4 || uploadingImages}
                  className="input-base"
                />
                <p className="text-xs text-slate-500 dark:text-navy-400">
                  {campaignImages.length}/4 images • Max 5MB par image • JPG, PNG, GIF, WEBP
                </p>

                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-3">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-slate-200 dark:border-navy-700"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          disabled={uploadingImages}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {uploadingImages && (
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-navy-300">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gold-500"></div>
                    Upload des images en cours...
                  </div>
                )}
              </div>
            </label>

            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-navy-700 dark:bg-navy-800">
              <p className="text-sm font-semibold text-navy-900 dark:text-white">Points mis en avant</p>
              <ul className="grid gap-2 text-sm text-slate-600 dark:text-navy-300">
                <li>• Vérification de campagne et badge de confiance</li>
                <li>• Support Mobile Money et cartes internationales</li>
                <li>• Aperçu IA pour optimiser votre texte</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-base btn-lg bg-gold-500 text-navy-900 hover:bg-gold-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Publication en cours...' : 'Publier la campagne'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
