const fs = require('fs');
const path = require('path');

const profileContent = `import { useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { ArrowLeft, User, Lock, Heart, Settings } from 'lucide-react'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

interface UserProfile {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  phone: string | null
  bio: string | null
  profilePictureUrl: string | null
  role: string
  provider: string
  isPremium?: boolean
}

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'info' | 'security'>('info')
  
  // Profile edit states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [bio, setBio] = useState('')
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [updatingProfile, setUpdatingProfile] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileError, setProfileError] = useState('')
  
  // Password states
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [hasLocalPassword, setHasLocalPassword] = useState(false)
  
  // Premium modal
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [premiumPhone, setPremiumPhone] = useState('')
  const [premiumLoading, setPremiumLoading] = useState(false)
  const [premiumSuccess, setPremiumSuccess] = useState('')
  const [premiumError, setPremiumError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        navigate({ to: '/auth/login' })
        return
      }

      try {
        const userResponse = await axios.get(\`\${API_URL}/users/profile\`, {
          headers: { Authorization: \`Bearer \${token}\` },
          timeout: 60000,
        })
        const userData = userResponse.data.user
        setUser(userData)
        setFirstName(userData.firstName || '')
        setLastName(userData.lastName || '')
        setPhone(userData.phone || '')
        setBio(userData.bio || '')
        setPreviewImage(userData.profilePictureUrl || null)
        setHasLocalPassword(userData.provider === 'local')
      } catch (error: any) {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token')
          navigate({ to: '/auth/login' })
        }
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [navigate])

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setProfilePictureFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleUploadProfilePicture = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profilePictureFile) return

    setUpdatingProfile(true)
    setProfileError('')
    setProfileSuccess('')

    try {
      const token = localStorage.getItem('auth_token')
      const formData = new FormData()
      formData.append('profilePicture', profilePictureFile)

      const response = await axios.post(\`\${API_URL}/users/profile/upload-picture\`, formData, {
        headers: {
          Authorization: \`Bearer \${token}\`,
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000,
      })

      setUser(response.data.user)
      setProfileSuccess('Photo de profil mise à jour avec succès')
      setProfilePictureFile(null)
      const fileInput = document.getElementById('profilePicture') as HTMLInputElement
      if (fileInput) fileInput.value = ''
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Erreur lors du téléchargement')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer votre photo de profil ?')) return

    try {
      const token = localStorage.getItem('auth_token')
      const response = await axios.delete(\`\${API_URL}/users/profile/picture\`, {
        headers: { Authorization: \`Bearer \${token}\` },
        timeout: 60000,
      })

      setUser(response.data.user)
      setPreviewImage(null)
      setProfileSuccess('Photo de profil supprimée')
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Erreur lors de la suppression')
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingProfile(true)
    setProfileError('')
    setProfileSuccess('')

    try {
      const token = localStorage.getItem('auth_token')
      const response = await axios.put(
        \`\${API_URL}/users/profile\`,
        {
          firstName,
          lastName,
          phone,
          bio,
        },
        {
          headers: { Authorization: \`Bearer \${token}\` },
          timeout: 60000,
        }
      )

      setUser(response.data.user)
      setProfileSuccess('Profil mis à jour avec succès')
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas')
      return
    }

    if (newPassword.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    setPasswordLoading(true)
    setPasswordError('')
    setPasswordSuccess('')

    try {
      const token = localStorage.getItem('auth_token')
      await axios.post(
        \`\${API_URL}/password/change\`,
        {
          currentPassword,
          newPassword,
        },
        {
          headers: { Authorization: \`Bearer \${token}\` },
          timeout: 60000,
        }
      )

      setPasswordSuccess('Mot de passe mis à jour avec succès')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setShowPasswordForm(false)
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleSubscribePremium = async (e: React.FormEvent) => {
    e.preventDefault()
    setPremiumLoading(true)
    setPremiumError('')
    setPremiumSuccess('')

    try {
      const token = localStorage.getItem('auth_token')
      const response = await axios.post(
        \`\${API_URL}/premium/subscribe\`,
        { phone: premiumPhone },
        {
          headers: { Authorization: \`Bearer \${token}\` },
          timeout: 60000,
        }
      )

      setUser(response.data.user)
      setPremiumSuccess('Abonnement premium initié avec succès')
      setPremiumPhone('')
      setShowPremiumModal(false)
      setTimeout(() => {
        window.location.href = response.data.redirectUrl || '/dashboard'
      }, 2000)
    } catch (err: any) {
      setPremiumError(err.response?.data?.message || 'Erreur lors de l\\'abonnement')
    } finally {
      setPremiumLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-navy-300">Chargement du profil...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900">
      <section className="container-max-md py-8 sm:py-12">
        <button
          onClick={() => navigate({ to: '/dashboard' })}
          className="inline-flex items-center text-sm font-medium text-navy-600 hover:text-navy-900 dark:text-navy-300 dark:hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour au tableau de bord
        </button>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-slate-200 dark:border-navy-700">
          <button
            onClick={() => setActiveTab('info')}
            className={\`px-6 py-3 font-medium border-b-2 transition-colors \${
              activeTab === 'info'
                ? 'border-gold-500 text-gold-600 dark:text-gold-400'
                : 'border-transparent text-slate-600 dark:text-navy-300'
            }\`}
          >
            <span className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Mes informations
            </span>
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={\`px-6 py-3 font-medium border-b-2 transition-colors \${
              activeTab === 'security'
                ? 'border-gold-500 text-gold-600 dark:text-gold-400'
                : 'border-transparent text-slate-600 dark:text-navy-300'
            }\`}
          >
            <span className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Sécurité
            </span>
          </button>
        </div>

        {activeTab === 'info' && (
          <div className="grid gap-6">
            {/* Photo de profil */}
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6">
              <div className="flex items-center mb-6">
                <div className="h-12 w-12 rounded-full bg-gold-100 dark:bg-gold-900/30 flex items-center justify-center mr-4">
                  <User className="h-6 w-6 text-gold-600 dark:text-gold-400" />
                </div>
                <h3 className="text-lg font-semibold text-navy-900 dark:text-white">Photo de profil</h3>
              </div>

              <div className="flex flex-col sm:flex-row gap-6">
                {previewImage || user?.profilePictureUrl ? (
                  <div className="flex-shrink-0">
                    <img
                      src={previewImage || user?.profilePictureUrl}
                      alt="Profile"
                      className="h-32 w-32 rounded-lg object-cover border-2 border-slate-200 dark:border-navy-700"
                    />
                  </div>
                ) : (
                  <div className="h-32 w-32 rounded-lg bg-slate-100 dark:bg-navy-700 flex items-center justify-center border-2 border-dashed border-slate-300 dark:border-navy-600">
                    <User className="h-12 w-12 text-slate-400 dark:text-navy-400" />
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-center">
                  <form onSubmit={handleUploadProfilePicture} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                        Choisir une image
                      </label>
                      <input
                        type="file"
                        id="profilePicture"
                        onChange={handleProfilePictureChange}
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        className="block w-full text-sm text-slate-500 dark:text-slate-400"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={!profilePictureFile || updatingProfile}
                        className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                      >
                        {updatingProfile ? 'Téléchargement...' : 'Télécharger'}
                      </button>

                      {user?.profilePictureUrl && (
                        <button
                          type="button"
                          onClick={handleDeleteProfilePicture}
                          disabled={updatingProfile}
                          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300"
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Informations personnelles */}
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6">
              <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-6 flex items-center gap-3">
                <Settings className="h-5 w-5 text-gold-600" />
                Informations personnelles
              </h3>

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                      Prénom
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      disabled={updatingProfile}
                      className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                      Nom
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      disabled={updatingProfile}
                      className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                    Email (non modifiable)
                  </label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-slate-100 dark:bg-navy-600 text-slate-600 dark:text-slate-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={updatingProfile}
                    placeholder="+33612345678"
                    className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                    Bio (optionnel)
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    disabled={updatingProfile}
                    placeholder="Parlez-nous de vous..."
                    rows={4}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 disabled:bg-slate-100 resize-none"
                  />
                </div>

                {profileError && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
                    {profileError}
                  </div>
                )}

                {profileSuccess && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300">
                    {profileSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="w-full px-4 py-3 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  {updatingProfile ? 'Mise à jour...' : 'Mettre à jour le profil'}
                </button>
              </form>
            </div>

            {/* Premium */}
            {!user?.isPremium && (
              <div className="bg-gradient-to-r from-gold-500 to-orange-500 rounded-xl p-6 text-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <Heart className="h-6 w-6 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-lg font-semibold">Passez à Premium</h3>
                      <p className="mt-2 text-sm opacity-90">
                        Accédez à des fonctionnalités exclusives et collectez plus efficacement
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowPremiumModal(true)}
                  className="mt-4 px-6 py-2 bg-white text-gold-600 font-medium rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Découvrir Premium
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Mot de passe */}
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6">
              <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-6 flex items-center gap-3">
                <Lock className="h-5 w-5 text-gold-600" />
                Mot de passe
              </h3>

              {hasLocalPassword ? (
                <div>
                  {!showPasswordForm ? (
                    <button
                      onClick={() => setShowPasswordForm(true)}
                      className="px-6 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors"
                    >
                      Modifier le mot de passe
                    </button>
                  ) : (
                    <form onSubmit={handleChangePassword} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                          Mot de passe actuel
                        </label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          disabled={passwordLoading}
                          className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                          Nouveau mot de passe
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          disabled={passwordLoading}
                          className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                          Confirmer le mot de passe
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          disabled={passwordLoading}
                          className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500"
                        />
                      </div>

                      {passwordError && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
                          {passwordError}
                        </div>
                      )}

                      {passwordSuccess && (
                        <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300 text-sm">
                          {passwordSuccess}
                        </div>
                      )}

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={passwordLoading}
                          className="px-6 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300"
                        >
                          {passwordLoading ? 'Mise à jour...' : 'Mettre à jour'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPasswordForm(false)
                            setCurrentPassword('')
                            setNewPassword('')
                            setConfirmPassword('')
                            setPasswordError('')
                            setPasswordSuccess('')
                          }}
                          className="px-6 py-2 border border-slate-300 dark:border-navy-600 text-slate-700 dark:text-navy-200 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-navy-700"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <p className="text-slate-600 dark:text-navy-300 text-sm">
                  Vous êtes connecté via une connexion externe. Vous pouvez créer un mot de passe pour accéder au compte avec email/mot de passe.
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Premium Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-navy-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-4">
              Passer à Premium
            </h3>

            <form onSubmit={handleSubscribePremium} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-navy-200 mb-2">
                  Numéro Mobile Money
                </label>
                <input
                  type="tel"
                  value={premiumPhone}
                  onChange={(e) => setPremiumPhone(e.target.value)}
                  disabled={premiumLoading}
                  placeholder="+22678901234"
                  className="w-full px-4 py-2 border border-slate-300 dark:border-navy-600 rounded-lg bg-white dark:bg-navy-700 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500"
                  required
                />
              </div>

              {premiumError && (
                <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
                  {premiumError}
                </div>
              )}

              {premiumSuccess && (
                <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300 text-sm">
                  {premiumSuccess}
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={premiumLoading || !premiumPhone}
                  className="flex-1 px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white font-medium rounded-lg transition-colors disabled:bg-slate-300"
                >
                  {premiumLoading ? 'Traitement...' : 'Continuer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPremiumModal(false)
                    setPremiumPhone('')
                    setPremiumError('')
                    setPremiumSuccess('')
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-navy-600 text-slate-700 dark:text-navy-200 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-navy-700"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
`;

const filePath = path.join(__dirname, 'apps', 'frontend', 'src', 'pages', 'ProfilePage.tsx');
fs.writeFileSync(filePath, profileContent, 'utf-8');
console.log('ProfilePage.tsx fixed successfully!');
