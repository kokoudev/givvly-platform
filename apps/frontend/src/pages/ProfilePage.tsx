import { useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { User, Lock, Key, AlertCircle, Mail, Phone, Shield, Star, Camera, Edit3 } from 'lucide-react'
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
  provider?: string
  hasLocalPassword?: boolean
  isPremium?: boolean
  kycStatus?: string
}

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'info' | 'security'>('info')
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    bio: '',
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        navigate({ to: '/auth/login' })
        return
      }

      try {
        const userResponse = await axios.get(`${API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000,
        })
        const userData = userResponse.data.user
        setUser(userData)
        setProfileForm({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          phone: userData.phone || '',
          bio: userData.bio || '',
        })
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

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSuccess('')
    try {
      const token = localStorage.getItem('auth_token')
      await axios.put(`${API_URL}/users/profile`, profileForm, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 60000,
      })
      setProfileSuccess('Profil mis à jour avec succès')
      setEditingProfile(false)
      // Reload user data
      const userResponse = await axios.get(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 60000,
      })
      setUser(userResponse.data.user)
    } catch (error: any) {
      setProfileSuccess('Erreur lors de la mise à jour du profil')
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    setPasswordLoading(true)

    // Validate passwords
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas')
      setPasswordLoading(false)
      return
    }

    if (passwordForm.newPassword.length < 12) {
      setPasswordError('Le mot de passe doit contenir au moins 12 caractères')
      setPasswordLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      const payload: any = {
        newPassword: passwordForm.newPassword,
      }

      // Add current password if user has local password
      if (user?.hasLocalPassword) {
        payload.currentPassword = passwordForm.currentPassword
        if (!passwordForm.currentPassword) {
          setPasswordError('Veuillez entrer votre mot de passe actuel')
          setPasswordLoading(false)
          return
        }
      }

      await axios.post(`${API_URL}/auth/password`, payload, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 60000,
      })

      setPasswordSuccess('Mot de passe mis à jour avec succès')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })

      // Reload user data to update hasLocalPassword status
      const userResponse = await axios.get(`${API_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 60000,
      })
      setUser(userResponse.data.user)
    } catch (error: any) {
      setPasswordError(error.response?.data?.message || 'Erreur lors de la mise à jour du mot de passe')
    } finally {
      setPasswordLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500 mx-auto"></div>
          <p className="mt-4 text-navy-600 dark:text-navy-300">Chargement du profil...</p>
        </div>
      </div>
    )
  }

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.[0] || ''
    const last = lastName?.[0] || ''
    return (first + last).toUpperCase() || 'U'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100 dark:from-navy-900 dark:via-navy-900 dark:to-navy-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white dark:bg-navy-800 rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-navy-900 via-navy-800 to-gold-500"></div>
          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16">
              <div className="flex items-end gap-6">
                <div className="w-32 h-32 rounded-2xl bg-white dark:bg-navy-700 shadow-xl flex items-center justify-center border-4 border-white dark:border-navy-800 overflow-hidden">
                  {user?.profilePictureUrl ? (
                    <img src={user.profilePictureUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl font-bold text-navy-900 dark:text-white">
                      {getInitials(user?.firstName, user?.lastName)}
                    </span>
                  )}
                </div>
                <div className="pb-2">
                  <h1 className="text-3xl font-bold text-navy-900 dark:text-white">
                    {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : 'Utilisateur'}
                  </h1>
                  <p className="text-navy-600 dark:text-navy-300 mt-1">{user?.email}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {user?.isPremium && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                        <Star className="w-3 h-3 mr-1" />
                        Premium
                      </span>
                    )}
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      user?.kycStatus === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                      user?.kycStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                      user?.kycStatus === 'REJECTED' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      <Shield className="w-3 h-3 mr-1" />
                      {user?.kycStatus === 'VERIFIED' ? 'Vérifié' :
                       user?.kycStatus === 'PENDING' ? 'En attente' :
                       user?.kycStatus === 'REJECTED' ? 'Rejeté' :
                       'Non soumis'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setEditingProfile(!editingProfile)}
                className="mt-4 sm:mt-0 px-4 py-2 bg-gold-500 text-navy-900 rounded-lg hover:bg-gold-400 transition-colors font-medium flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                {editingProfile ? 'Annuler' : 'Modifier'}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-navy-700 mb-6 bg-white dark:bg-navy-800 rounded-t-xl px-6">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'info'
                ? 'text-gold-500 border-b-2 border-gold-500'
                : 'text-navy-600 dark:text-navy-300 hover:text-navy-900 dark:hover:text-white'
            }`}
          >
            <User className="inline-block h-5 w-5 mr-2" />
            Infos Personnelles
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'security'
                ? 'text-gold-500 border-b-2 border-gold-500'
                : 'text-navy-600 dark:text-navy-300 hover:text-navy-900 dark:hover:text-white'
            }`}
          >
            <Lock className="inline-block h-5 w-5 mr-2" />
            Sécurité
          </button>
        </div>

        {activeTab === 'info' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-navy-900 dark:text-white">Informations personnelles</h3>
                {!editingProfile && (
                  <button
                    onClick={() => setEditingProfile(true)}
                    className="text-gold-500 hover:text-gold-600 text-sm font-medium"
                  >
                    Modifier
                  </button>
                )}
              </div>

              {profileSuccess && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-6">
                  <p className="text-sm text-green-700 dark:text-green-300">{profileSuccess}</p>
                </div>
              )}

              {editingProfile ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">Prénom</label>
                      <input
                        type="text"
                        value={profileForm.firstName}
                        onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">Nom</label>
                      <input
                        type="text"
                        value={profileForm.lastName}
                        onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">Téléphone</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">Bio</label>
                    <textarea
                      rows={4}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent resize-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-gold-500 text-navy-900 rounded-xl hover:bg-gold-400 transition-colors font-medium"
                    >
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="px-6 py-3 border border-slate-300 dark:border-navy-600 text-navy-600 dark:text-navy-300 rounded-xl hover:bg-slate-50 dark:hover:bg-navy-700 transition-colors font-medium"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-navy-700 rounded-xl">
                    <Mail className="w-5 h-5 text-navy-400 dark:text-navy-300 mt-0.5" />
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-navy-500 dark:text-navy-400 mb-1">Email</label>
                      <p className="text-navy-900 dark:text-white font-medium">{user?.email || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-navy-700 rounded-xl">
                    <User className="w-5 h-5 text-navy-400 dark:text-navy-300 mt-0.5" />
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-navy-500 dark:text-navy-400 mb-1">Nom complet</label>
                      <p className="text-navy-900 dark:text-white font-medium">
                        {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '-'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-navy-700 rounded-xl">
                    <Phone className="w-5 h-5 text-navy-400 dark:text-navy-300 mt-0.5" />
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-navy-500 dark:text-navy-400 mb-1">Téléphone</label>
                      <p className="text-navy-900 dark:text-white font-medium">{user?.phone || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-navy-700 rounded-xl">
                    <User className="w-5 h-5 text-navy-400 dark:text-navy-300 mt-0.5" />
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-navy-500 dark:text-navy-400 mb-1">Bio</label>
                      <p className="text-navy-900 dark:text-white font-medium">{user?.bio || '-'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Account Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Key className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                  </div>
                  <h3 className="font-semibold text-navy-900 dark:text-white">Méthode de connexion</h3>
                </div>
                <div className="flex items-center gap-2">
                  {user?.provider === 'google' ? (
                    <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-red-100 text-red-700">
                      <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Google
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-100 text-blue-700">
                      <Key className="w-4 h-4 mr-2" />
                      Email/Mot de passe
                    </span>
                  )}
                  {!user?.hasLocalPassword && user?.provider === 'google' && (
                    <span className="text-xs text-slate-500">(Pas de mot de passe)</span>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Star className="w-5 h-5 text-purple-600 dark:text-purple-300" />
                  </div>
                  <h3 className="font-semibold text-navy-900 dark:text-white">Abonnement</h3>
                </div>
                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
                  user?.isPremium ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {user?.isPremium ? 'Premium' : 'Standard'}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-navy-800 rounded-xl border border-slate-200 dark:border-navy-700 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-navy-100 dark:bg-navy-700 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-navy-600 dark:text-navy-300" />
                </div>
                <h3 className="text-lg font-semibold text-navy-900 dark:text-white">Mot de passe</h3>
              </div>

              {!user?.hasLocalPassword && user?.provider === 'google' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-300 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
                        Ajouter un mot de passe
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                        Vous êtes connecté via Google. Vous pouvez ajouter un mot de passe pour vous connecter également avec votre email.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-4">
                {user?.hasLocalPassword && (
                  <div>
                    <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                      Mot de passe actuel
                    </label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                      required={user?.hasLocalPassword}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    required
                    minLength={12}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Minimum 12 caractères avec majuscule, minuscule, chiffre et caractère spécial
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy-700 dark:text-navy-200 mb-2">
                    Confirmer le mot de passe
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-600 bg-slate-50 dark:bg-navy-900 text-navy-900 dark:text-white focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                    required
                    minLength={12}
                  />
                </div>

                {passwordError && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                    <p className="text-sm text-red-700 dark:text-red-300">{passwordError}</p>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                    <p className="text-sm text-green-700 dark:text-green-300">{passwordSuccess}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="w-full px-6 py-3 bg-gold-500 text-navy-900 rounded-xl hover:bg-gold-400 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {passwordLoading ? 'Mise à jour...' : user?.hasLocalPassword ? 'Modifier le mot de passe' : 'Ajouter un mot de passe'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

