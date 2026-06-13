const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'apps', 'frontend', 'src', 'pages', 'ProfilePage.tsx');

const content = `import { useNavigate } from '@tanstack/react-router'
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
  
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [bio, setBio] = useState('')
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [updatingProfile, setUpdatingProfile] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileError, setProfileError] = useState('')
  
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [hasLocalPassword, setHasLocalPassword] = useState(false)
  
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
        headers: { Authorization: \`Bearer \${token}\`, 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      setUser(response.data.user)
      setProfileSuccess('Photo de profil mise à jour')
      setProfilePictureFile(null)
      const fileInput = document.getElementById('profilePicture') as HTMLInputElement
      if (fileInput) fileInput.value = ''
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Erreur')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Êtes-vous sûr ?')) return
    try {
      const token = localStorage.getItem('auth_token')
      const response = await axios.delete(\`\${API_URL}/users/profile/picture\`, {
        headers: { Authorization: \`Bearer \${token}\` },
        timeout: 60000,
      })
      setUser(response.data.user)
      setPreviewImage(null)
      setProfileSuccess('Photo supprimée')
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Erreur')
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingProfile(true)
    setProfileError('')
    setProfileSuccess('')
    try {
      const token = localStorage.getItem('auth_token')
      const response = await axios.put(\`\${API_URL}/users/profile\`, { firstName, lastName, phone, bio }, {
        headers: { Authorization: \`Bearer \${token}\` },
        timeout: 60000,
      })
      setUser(response.data.user)
      setProfileSuccess('Profil mis à jour')
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Erreur')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setPasswordError('Mots de passe différents')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('Min 8 caractères')
      return
    }
    setPasswordLoading(true)
    setPasswordError('')
    setPasswordSuccess('')
    try {
      const token = localStorage.getItem('auth_token')
      await axios.post(\`\${API_URL}/password/change\`, { currentPassword, newPassword }, {
        headers: { Authorization: \`Bearer \${token}\` },
        timeout: 60000,
      })
      setPasswordSuccess('Mot de passe mis à jour')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setShowPasswordForm(false)
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || 'Erreur')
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
      const response = await axios.post(\`\${API_URL}/premium/subscribe\`, { phone: premiumPhone }, {
        headers: { Authorization: \`Bearer \${token}\` },
        timeout: 60000,
      })
      setUser(response.data.user)
      setPremiumSuccess('Succès')
      setPremiumPhone('')
      setShowPremiumModal(false)
      setTimeout(() => { window.location.href = response.data.redirectUrl || '/dashboard' }, 2000)
    } catch (err: any) {
      setPremiumError(err.response?.data?.message || 'Erreur')
    } finally {
      setPremiumLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-navy-300">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900">
      <section className="container-max-md py-8 sm:py-12">
        <button onClick={() => navigate({ to: '/dashboard' })} className="inline-flex items-center text-sm font-medium text-navy-600 hover:text-navy-900 dark:text-navy-300 dark:hover:text-white transition-colors mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </button>
        <div className="flex gap-2 mb-8 border-b border-slate-200 dark:border-navy-700">
          <button onClick={() => setActiveTab('info')} className={\`px-6 py-3 font-medium border-b-2 \${activeTab === 'info' ? 'border-gold-500 text-gold-600' : 'border-transparent text-slate-600'}\`}>
            <User className="h-4 w-4 inline mr-2" />
            Infos
          </button>
          <button onClick={() => setActiveTab('security')} className={\`px-6 py-3 font-medium border-b-2 \${activeTab === 'security' ? 'border-gold-500 text-gold-600' : 'border-transparent text-slate-600'}\`}>
            <Lock className="h-4 w-4 inline mr-2" />
            Sécurité
          </button>
        </div>

        {activeTab === 'info' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-navy-800 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold mb-4">Photo</h3>
              <div className="flex gap-6 items-start">
                {previewImage || user?.profilePictureUrl ? (
                  <img src={previewImage || user?.profilePictureUrl} alt="Profile" className="h-32 w-32 rounded-lg object-cover" />
                ) : (
                  <div className="h-32 w-32 rounded-lg bg-slate-100 flex items-center justify-center">
                    <User className="h-12 w-12 text-slate-400" />
                  </div>
                )}
                <form onSubmit={handleUploadProfilePicture} className="space-y-3 flex-1">
                  <input type="file" id="profilePicture" onChange={handleProfilePictureChange} accept="image/*" className="block w-full text-sm" />
                  <div className="flex gap-2">
                    <button type="submit" disabled={!profilePictureFile || updatingProfile} className="px-4 py-2 bg-gold-500 text-white rounded-lg disabled:opacity-50">
                      {updatingProfile ? 'Upload...' : 'Upload'}
                    </button>
                    {user?.profilePictureUrl && (
                      <button type="button" onClick={handleDeleteProfilePicture} disabled={updatingProfile} className="px-4 py-2 bg-red-500 text-white rounded-lg disabled:opacity-50">
                        Supprimer
                      </button>
                    )}
                  </div>
                </form>
              </div>
              {profileError && <p className="text-red-600 text-sm mt-2">{profileError}</p>}
              {profileSuccess && <p className="text-green-600 text-sm mt-2">{profileSuccess}</p>}
            </div>

            <div className="bg-white dark:bg-navy-800 rounded-xl p-6 border border-slate-200">
              <h3 className="text-lg font-semibold mb-4">Informations</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Prénom" className="px-3 py-2 border rounded-lg" />
                  <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Nom" className="px-3 py-2 border rounded-lg" />
                </div>
                <input type="email" value={user?.email || ''} disabled placeholder="Email" className="w-full px-3 py-2 border rounded-lg bg-slate-100" />
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Téléphone" className="w-full px-3 py-2 border rounded-lg" />
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" rows={3} className="w-full px-3 py-2 border rounded-lg resize-none" />
                {profileError && <p className="text-red-600 text-sm">{profileError}</p>}
                {profileSuccess && <p className="text-green-600 text-sm">{profileSuccess}</p>}
                <button type="submit" disabled={updatingProfile} className="w-full px-4 py-2 bg-gold-500 text-white rounded-lg disabled:opacity-50">
                  {updatingProfile ? 'Mise à jour...' : 'Mettre à jour'}
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="bg-white dark:bg-navy-800 rounded-xl p-6 border border-slate-200">
            <h3 className="text-lg font-semibold mb-4">Mot de passe</h3>
            {hasLocalPassword ? (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Actuel" className="w-full px-3 py-2 border rounded-lg" />
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Nouveau" className="w-full px-3 py-2 border rounded-lg" />
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirmer" className="w-full px-3 py-2 border rounded-lg" />
                {passwordError && <p className="text-red-600 text-sm">{passwordError}</p>}
                {passwordSuccess && <p className="text-green-600 text-sm">{passwordSuccess}</p>}
                <button type="submit" disabled={passwordLoading} className="w-full px-4 py-2 bg-gold-500 text-white rounded-lg disabled:opacity-50">
                  {passwordLoading ? 'Mise à jour...' : 'Mettre à jour'}
                </button>
              </form>
            ) : (
              <p className="text-slate-600">Connecté via externe.</p>
            )}
          </div>
        )}
      </section>

      {showPremiumModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-navy-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Premium</h3>
            <form onSubmit={handleSubscribePremium} className="space-y-4">
              <input type="tel" value={premiumPhone} onChange={(e) => setPremiumPhone(e.target.value)} placeholder="+226..." className="w-full px-3 py-2 border rounded-lg" required />
              {premiumError && <p className="text-red-600 text-sm">{premiumError}</p>}
              {premiumSuccess && <p className="text-green-600 text-sm">{premiumSuccess}</p>}
              <div className="flex gap-3">
                <button type="submit" disabled={premiumLoading || !premiumPhone} className="flex-1 px-4 py-2 bg-gold-500 text-white rounded-lg disabled:opacity-50">
                  {premiumLoading ? 'Traitement...' : 'Continuer'}
                </button>
                <button type="button" onClick={() => { setShowPremiumModal(false); setPremiumPhone(''); setPremiumError(''); setPremiumSuccess(''); }} className="flex-1 px-4 py-2 border rounded-lg">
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

try {
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log('✅ ProfilePage.tsx fixed successfully!');
} catch (err) {
  console.error('❌ Error:', err.message);
  process.exit(1);
}
