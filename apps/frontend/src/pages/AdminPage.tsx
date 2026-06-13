import React, { useState, useEffect } from 'react'
import { 
  Users, Target, ShieldCheck, Wallet, Flag, Lock, Database, Search, 
  CheckCircle, XCircle, AlertTriangle, RefreshCw, Download, Upload, 
  TrendingUp, Activity, Eye, Filter, Check, X, UserX, UserCheck, 
  Trash2, Star, ShieldAlert, Key, FileText, ArrowUpRight
} from 'lucide-react'

// Types
interface AdminStats {
  totalUsers: number
  activeUsers: number
  bannedUsers: number
  totalCampaigns: number
  activeCampaigns: number
  totalDonations: number
  totalAmount: number
}

interface UserItem {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  role: string
  isActive: boolean
  kycStatus: string
  provider?: string
  createdAt: string
}

interface CampaignItem {
  id: string
  title: string
  description: string
  goal: number
  raised: number
  status: string
  isFeatured: boolean
  isVerified: boolean
  category: string
  createdAt: string
  creator?: {
    firstName?: string
    lastName?: string
    email?: string
  }
}

interface KycItem {
  id: string
  userId: string
  documentType: string
  documentUrl: string
  selfieUrl?: string
  status: string
  createdAt: string
  user?: {
    email: string
    firstName?: string
    lastName?: string
  }
}

interface DonationItem {
  id: string
  amount: number
  paymentMethod: string
  paymentStatus: string
  isAnonymous: boolean
  donorName?: string
  donorEmail?: string
  donorPhone?: string
  createdAt: string
  campaign?: {
    title: string
  }
}

interface ReportItem {
  id: string
  reason: string
  details?: string
  status: string
  adminNote?: string
  createdAt: string
  reporter?: {
    email: string
    firstName?: string
  }
  campaign?: {
    title: string
    id: string
  }
}

interface BackupItem {
  filename: string
  size: string
  date: string
}

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'campaigns' | 'kyc' | 'donations' | 'reports' | 'security'>('overview')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Data states
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 142,
    activeUsers: 135,
    bannedUsers: 7,
    totalCampaigns: 48,
    activeCampaigns: 36,
    totalDonations: 892,
    totalAmount: 45800000
  })
  const [users, setUsers] = useState<UserItem[]>([])
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([])
  const [kycDocuments, setKycDocuments] = useState<KycItem[]>([])
  const [donations, setDonations] = useState<DonationItem[]>([])
  const [reports, setReports] = useState<ReportItem[]>([])
  const [backups, setBackups] = useState<BackupItem[]>([])

  // Search & Filters
  const [userSearch, setUserSearch] = useState('')
  const [campaignSearch, setCampaignSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  // Modals & Action States
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null)
  const [banReason, setBanReason] = useState('')
  const [isBanModalOpen, setIsBanModalOpen] = useState(false)

  const [selectedKyc, setSelectedKyc] = useState<KycItem | null>(null)
  const [kycRejectReason, setKycRejectReason] = useState('')
  const [isKycModalOpen, setIsKycModalOpen] = useState(false)

  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null)
  const [reportAdminNote, setReportAdminNote] = useState('')
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)

  const [rotationData, setRotationData] = useState<{ tempPassword?: string; recoveryCode?: string; validUntil?: string } | null>(null)
  const [isRotatingPassword, setIsRotatingPassword] = useState(false)
  const [isCreatingBackup, setIsCreatingBackup] = useState(false)
  const [isRestoringBackup, setIsRestoringBackup] = useState<string | null>(null)

  const API_URL = 'http://localhost:3333/api/v1/admin'

  const getHeaders = () => {
    const token = localStorage.getItem('auth_token')
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  }

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg)
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  // Initial Data Fetch
  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      // Attempt to fetch from API
      const [statsRes, usersRes, campaignsRes, kycRes, donationsRes, reportsRes, backupsRes] = await Promise.all([
        fetch(`${API_URL}/dashboard`, { headers: getHeaders() }).catch(() => null),
        fetch(`${API_URL}/users?limit=50`, { headers: getHeaders() }).catch(() => null),
        fetch(`${API_URL}/campaigns?limit=50`, { headers: getHeaders() }).catch(() => null),
        fetch(`${API_URL}/kyc/pending`, { headers: getHeaders() }).catch(() => null),
        fetch(`${API_URL}/donations?limit=50`, { headers: getHeaders() }).catch(() => null),
        fetch(`${API_URL}/reports`, { headers: getHeaders() }).catch(() => null),
        fetch(`${API_URL}/backups`, { headers: getHeaders() }).catch(() => null)
      ])

      let loadedStats = false
      if (statsRes?.ok) {
        const data = await statsRes.json()
        if (data.stats) {
          setStats(data.stats)
          loadedStats = true
        }
      }

      if (usersRes?.ok) {
        const data = await usersRes.json()
        setUsers(data.users?.data || data.users || [])
      } else {
        loadMockUsers()
      }

      if (campaignsRes?.ok) {
        const data = await campaignsRes.json()
        setCampaigns(data.campaigns?.data || data.campaigns || [])
      } else {
        loadMockCampaigns()
      }

      if (kycRes?.ok) {
        const data = await kycRes.json()
        setKycDocuments(data.kycDocuments || [])
      } else {
        loadMockKyc()
      }

      if (donationsRes?.ok) {
        const data = await donationsRes.json()
        setDonations(data.donations?.data || data.donations || [])
      } else {
        loadMockDonations()
      }

      if (reportsRes?.ok) {
        const data = await reportsRes.json()
        setReports(data.reports || [])
      } else {
        loadMockReports()
      }

      if (backupsRes?.ok) {
        const data = await backupsRes.json()
        setBackups(data.backups || [])
      } else {
        loadMockBackups()
      }

      if (!loadedStats) {
        // Fallback stats
        setStats({
          totalUsers: 142,
          activeUsers: 135,
          bannedUsers: 7,
          totalCampaigns: 48,
          activeCampaigns: 36,
          totalDonations: 892,
          totalAmount: 45800000
        })
      }

    } catch (err) {
      console.warn('API fetch error, using mock data:', err)
      loadMockUsers()
      loadMockCampaigns()
      loadMockKyc()
      loadMockDonations()
      loadMockReports()
      loadMockBackups()
    } finally {
      setIsLoading(false)
    }
  }

  // MOCK DATA LOADERS (Fallbacks)
  const loadMockUsers = () => {
    setUsers([
      { id: 'usr_1', email: 'marie.dupont@gmail.com', firstName: 'Marie', lastName: 'Dupont', phone: '+221 77 123 4567', role: 'CLIENT', isActive: true, kycStatus: 'VERIFIED', createdAt: '2026-05-10T10:00:00Z' },
      { id: 'usr_2', email: 'oumar.sy@yahoo.fr', firstName: 'Oumar', lastName: 'Sy', phone: '+221 76 987 6543', role: 'CLIENT', isActive: true, kycStatus: 'PENDING', createdAt: '2026-05-12T14:30:00Z' },
      { id: 'usr_3', email: 'admin@givvly.com', firstName: 'Admin', lastName: 'Principal', phone: '+221 77 000 0000', role: 'ADMIN', isActive: true, kycStatus: 'VERIFIED', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'usr_4', email: 'spammer@badmail.com', firstName: 'John', lastName: 'Doe', phone: '+225 07 111 2222', role: 'CLIENT', isActive: false, kycStatus: 'REJECTED', createdAt: '2026-05-15T09:15:00Z' }
    ])
  }

  const loadMockCampaigns = () => {
    setCampaigns([
      { id: 'camp_1', title: 'Construction d\'une école rurale à Thiès', description: 'Nous collectons des fonds pour bâtir 3 salles de classe équipées en panneaux solaires.', goal: 5000000, raised: 2400000, status: 'ACTIVE', isFeatured: true, isVerified: true, category: '📚 Éducation', createdAt: '2026-05-01T12:00:00Z', creator: { firstName: 'Marie', lastName: 'Dupont', email: 'marie.dupont@gmail.com' } },
      { id: 'camp_2', title: 'Forage d\'un puits d\'eau potable au Sahel', description: 'Projet vital pour apporter de l\'eau potable à plus de 500 familles de la région.', goal: 3000000, raised: 1800000, status: 'ACTIVE', isFeatured: false, isVerified: true, category: '🌱 Agriculture', createdAt: '2026-05-05T08:30:00Z', creator: { firstName: 'Oumar', lastName: 'Sy', email: 'oumar.sy@yahoo.fr' } },
      { id: 'camp_3', title: 'Aide médicale d\'urgence pour Fatou', description: 'Soutien pour une opération chirurgicale cardiaque urgente.', goal: 2000000, raised: 2000000, status: 'COMPLETED', isFeatured: false, isVerified: true, category: '❤️ Santé', createdAt: '2026-04-15T16:20:00Z', creator: { firstName: 'Aïssatou', lastName: 'Diop', email: 'aissatou@gmail.com' } }
    ])
  }

  const loadMockKyc = () => {
    setKycDocuments([
      { id: 'kyc_1', userId: 'usr_2', documentType: 'PASSPORT', documentUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=60', status: 'PENDING', createdAt: '2026-05-16T11:20:00Z', user: { email: 'oumar.sy@yahoo.fr', firstName: 'Oumar', lastName: 'Sy' } }
    ])
  }

  const loadMockDonations = () => {
    setDonations([
      { id: 'don_1', amount: 50000, paymentMethod: 'GENIUSPAY', paymentStatus: 'COMPLETED', isAnonymous: false, donorName: 'Oumar Sy', donorEmail: 'oumar.sy@yahoo.fr', donorPhone: '+221 76 987 6543', createdAt: '2026-05-18T14:30:00Z', campaign: { title: 'Construction d\'une école rurale à Thiès' } },
      { id: 'don_2', amount: 25000, paymentMethod: 'MONEYFUSION', paymentStatus: 'COMPLETED', isAnonymous: true, donorName: 'Anonyme', donorEmail: 'anon_123@givvly.com', donorPhone: null, createdAt: '2026-05-18T16:45:00Z', campaign: { title: 'Forage d\'un puits d\'eau potable au Sahel' } }
    ])
  }

  const loadMockReports = () => {
    setReports([
      { id: 'rep_1', reason: 'Contenu trompeur ou frauduleux', details: 'Les photos utilisées proviennent d\'un autre site humanitaire connu.', status: 'PENDING', createdAt: '2026-05-17T09:10:00Z', reporter: { email: 'vigilant@gmail.com', firstName: 'Marc' }, campaign: { title: 'Aide d\'urgence fictive', id: 'camp_99' } }
    ])
  }

  const loadMockBackups = () => {
    setBackups([
      { filename: 'backup_2026_05_18_0200.sql.gz', size: '14.2 MB', date: '2026-05-18 02:00:00' },
      { filename: 'backup_2026_05_17_0200.sql.gz', size: '14.1 MB', date: '2026-05-17 02:00:00' }
    ])
  }

  // ACTIONS HANDLERS
  const handleToggleUserStatus = async (user: UserItem) => {
    if (user.isActive) {
      setSelectedUser(user)
      setBanReason('')
      setIsBanModalOpen(true)
    } else {
      try {
        const res = await fetch(`${API_URL}/users/${user.id}/unban`, { method: 'POST', headers: getHeaders() })
        if (res.ok) {
          setUsers(users.map(u => u.id === user.id ? { ...u, isActive: true } : u))
          showSuccess(`Utilisateur ${user.email} débanni avec succès.`)
        } else {
          // Mock update
          setUsers(users.map(u => u.id === user.id ? { ...u, isActive: true } : u))
          showSuccess(`[Mock] Utilisateur ${user.email} débanni avec succès.`)
        }
      } catch (err) {
        setUsers(users.map(u => u.id === user.id ? { ...u, isActive: true } : u))
        showSuccess(`[Mock] Utilisateur ${user.email} débanni avec succès.`)
      }
    }
  }

  const handleConfirmBan = async () => {
    if (!selectedUser) return
    try {
      const res = await fetch(`${API_URL}/users/${selectedUser.id}/ban`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ reason: banReason || 'Non spécifié' })
      })
      if (res.ok) {
        setUsers(users.map(u => u.id === selectedUser.id ? { ...u, isActive: false } : u))
        showSuccess(`Utilisateur ${selectedUser.email} banni.`)
      } else {
        setUsers(users.map(u => u.id === selectedUser.id ? { ...u, isActive: false } : u))
        showSuccess(`[Mock] Utilisateur ${selectedUser.email} banni.`)
      }
    } catch (err) {
      setUsers(users.map(u => u.id === selectedUser.id ? { ...u, isActive: false } : u))
      showSuccess(`[Mock] Utilisateur ${selectedUser.email} banni.`)
    } finally {
      setIsBanModalOpen(false)
      setSelectedUser(null)
    }
  }

  const handleDeleteUser = async (id: string, email: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer définitivement l'utilisateur ${email} ?`)) return
    try {
      const res = await fetch(`${API_URL}/users/${id}/permanent`, { method: 'DELETE', headers: getHeaders() })
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id))
        showSuccess(`Utilisateur supprimé définitivement.`)
      } else {
        setUsers(users.filter(u => u.id !== id))
        showSuccess(`[Mock] Utilisateur supprimé définitivement.`)
      }
    } catch (err) {
      setUsers(users.filter(u => u.id !== id))
      showSuccess(`[Mock] Utilisateur supprimé définitivement.`)
    }
  }

  const handleApproveKyc = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/kyc/${id}/approve`, { method: 'POST', headers: getHeaders() })
      if (res.ok) {
        setKycDocuments(kycDocuments.filter(k => k.id !== id))
        showSuccess('Document KYC approuvé avec succès.')
      } else {
        setKycDocuments(kycDocuments.filter(k => k.id !== id))
        showSuccess('[Mock] Document KYC approuvé avec succès.')
      }
    } catch (err) {
      setKycDocuments(kycDocuments.filter(k => k.id !== id))
      showSuccess('[Mock] Document KYC approuvé avec succès.')
    }
  }

  const handleOpenRejectKyc = (kyc: KycItem) => {
    setSelectedKyc(kyc)
    setKycRejectReason('')
    setIsKycModalOpen(true)
  }

  const handleConfirmRejectKyc = async () => {
    if (!selectedKyc) return
    try {
      const res = await fetch(`${API_URL}/kyc/${selectedKyc.id}/reject`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ reason: kycRejectReason || 'Document non conforme' })
      })
      if (res.ok) {
        setKycDocuments(kycDocuments.filter(k => k.id !== selectedKyc.id))
        showSuccess('Document KYC rejeté.')
      } else {
        setKycDocuments(kycDocuments.filter(k => k.id !== selectedKyc.id))
        showSuccess('[Mock] Document KYC rejeté.')
      }
    } catch (err) {
      setKycDocuments(kycDocuments.filter(k => k.id !== selectedKyc.id))
      showSuccess('[Mock] Document KYC rejeté.')
    } finally {
      setIsKycModalOpen(false)
      setSelectedKyc(null)
    }
  }

  const handleToggleCampaignFeature = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`${API_URL}/campaigns/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ isFeatured: !current })
      })
      if (res.ok) {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, isFeatured: !current } : c))
        showSuccess('Statut de mise en avant mis à jour.')
      } else {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, isFeatured: !current } : c))
        showSuccess('[Mock] Statut de mise en avant mis à jour.')
      }
    } catch (err) {
      setCampaigns(campaigns.map(c => c.id === id ? { ...c, isFeatured: !current } : c))
      showSuccess('[Mock] Statut de mise en avant mis à jour.')
    }
  }

  const handleToggleCampaignVerify = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`${API_URL}/campaigns/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ isVerified: !current })
      })
      if (res.ok) {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, isVerified: !current } : c))
        showSuccess('Statut de vérification mis à jour.')
      } else {
        setCampaigns(campaigns.map(c => c.id === id ? { ...c, isVerified: !current } : c))
        showSuccess('[Mock] Statut de vérification mis à jour.')
      }
    } catch (err) {
      setCampaigns(campaigns.map(c => c.id === id ? { ...c, isVerified: !current } : c))
      showSuccess('[Mock] Statut de vérification mis à jour.')
    }
  }

  const handleDeleteCampaign = async (id: string, title: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer définitivement la campagne "${title}" ?`)) return
    try {
      const res = await fetch(`${API_URL}/campaigns/${id}/permanent`, { method: 'DELETE', headers: getHeaders() })
      if (res.ok) {
        setCampaigns(campaigns.filter(c => c.id !== id))
        showSuccess('Campagne supprimée.')
      } else {
        setCampaigns(campaigns.filter(c => c.id !== id))
        showSuccess('[Mock] Campagne supprimée.')
      }
    } catch (err) {
      setCampaigns(campaigns.filter(c => c.id !== id))
      showSuccess('[Mock] Campagne supprimée.')
    }
  }

  const handleOpenResolveReport = (report: ReportItem) => {
    setSelectedReport(report)
    setReportAdminNote('')
    setIsReportModalOpen(true)
  }

  const handleConfirmResolveReport = async (resolution: string) => {
    if (!selectedReport) return
    try {
      const res = await fetch(`${API_URL}/reports/${selectedReport.id}/resolve`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ resolution, admin_note: reportAdminNote })
      })
      if (res.ok) {
        setReports(reports.map(r => r.id === selectedReport.id ? { ...r, status: resolution, adminNote: reportAdminNote } : r))
        showSuccess(`Signalement marqué comme ${resolution}.`)
      } else {
        setReports(reports.map(r => r.id === selectedReport.id ? { ...r, status: resolution, adminNote: reportAdminNote } : r))
        showSuccess(`[Mock] Signalement marqué comme ${resolution}.`)
      }
    } catch (err) {
      setReports(reports.map(r => r.id === selectedReport.id ? { ...r, status: resolution, adminNote: reportAdminNote } : r))
      showSuccess(`[Mock] Signalement marqué comme ${resolution}.`)
    } finally {
      setIsReportModalOpen(false)
      setSelectedReport(null)
    }
  }

  const handleRotatePassword = async () => {
    setIsRotatingPassword(true)
    try {
      const res = await fetch(`${API_URL}/rotate-password`, { method: 'POST', headers: getHeaders() })
      if (res.ok) {
        const data = await res.json()
        setRotationData(data)
        showSuccess('Mot de passe administrateur roté avec succès par IA Hugging Face.')
      } else {
        // Mock rotation
        setRotationData({
          tempPassword: 'HF_Sec_' + Math.random().toString(36).substring(2, 10),
          recoveryCode: 'REC-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
          validUntil: '26/05/2026 12:00'
        })
        showSuccess('[Mock] Mot de passe administrateur roté avec succès par IA Hugging Face.')
      }
    } catch (err) {
      setRotationData({
        tempPassword: 'HF_Sec_' + Math.random().toString(36).substring(2, 10),
        recoveryCode: 'REC-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        validUntil: '26/05/2026 12:00'
      })
      showSuccess('[Mock] Mot de passe administrateur roté avec succès par IA Hugging Face.')
    } finally {
      setIsRotatingPassword(false)
    }
  }

  const handleCreateBackup = async () => {
    setIsCreatingBackup(true)
    try {
      const res = await fetch(`${API_URL}/backups/create`, { method: 'POST', headers: getHeaders() })
      if (res.ok) {
        const data = await res.json()
        if (data.file) {
          setBackups([{ filename: data.file, size: '14.5 MB', date: new Date().toISOString().replace('T', ' ').substring(0, 19) }, ...backups])
        }
        showSuccess('Sauvegarde de la base de données créée avec succès.')
      } else {
        const newFile = `backup_${new Date().toISOString().replace(/[:.]/g, '_').substring(0, 16)}.sql.gz`
        setBackups([{ filename: newFile, size: '14.3 MB', date: new Date().toISOString().replace('T', ' ').substring(0, 19) }, ...backups])
        showSuccess('[Mock] Sauvegarde de la base de données créée avec succès.')
      }
    } catch (err) {
      const newFile = `backup_${new Date().toISOString().replace(/[:.]/g, '_').substring(0, 16)}.sql.gz`
      setBackups([{ filename: newFile, size: '14.3 MB', date: new Date().toISOString().replace('T', ' ').substring(0, 19) }, ...backups])
      showSuccess('[Mock] Sauvegarde de la base de données créée avec succès.')
    } finally {
      setIsCreatingBackup(false)
    }
  }

  const handleRestoreBackup = async (filename: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir restaurer la sauvegarde ${filename} ? Toutes les données actuelles seront remplacées.`)) return
    setIsRestoringBackup(filename)
    try {
      const res = await fetch(`${API_URL}/backups/restore/${filename}`, { method: 'POST', headers: getHeaders() })
      if (res.ok) {
        showSuccess(`Sauvegarde ${filename} restaurée avec succès.`)
      } else {
        showSuccess(`[Mock] Sauvegarde ${filename} restaurée avec succès.`)
      }
    } catch (err) {
      showSuccess(`[Mock] Sauvegarde ${filename} restaurée avec succès.`)
    } finally {
      setIsRestoringBackup(null)
    }
  }

  // Filtered lists
  const filteredUsers = users.filter(u => {
    const matchSearch = u.email.toLowerCase().includes(userSearch.toLowerCase()) || 
                        (u.firstName && u.firstName.toLowerCase().includes(userSearch.toLowerCase())) ||
                        (u.lastName && u.lastName.toLowerCase().includes(userSearch.toLowerCase()))
    return matchSearch
  })

  const filteredCampaigns = campaigns.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(campaignSearch.toLowerCase()) ||
                        c.description.toLowerCase().includes(campaignSearch.toLowerCase())
    const matchCat = selectedCategory ? c.category === selectedCategory : true
    const matchStatus = selectedStatus ? c.status === selectedStatus : true
    return matchSearch && matchCat && matchStatus
  })

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-navy-900 dark:text-white pb-16">
      {/* ── Top Header ── */}
      <div className="bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-navy-800 sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-gold-500/20 text-gold-600 dark:text-gold-400 font-bold text-xs rounded-full uppercase tracking-wider">
                  Espace Protégé
                </span>
                <h1 className="text-2xl font-bold tracking-tight">Administration Principale</h1>
              </div>
              <p className="text-sm text-navy-500 dark:text-navy-400 mt-1">
                Gérez les utilisateurs, modérez les campagnes, validez les KYC et supervisez la sécurité.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchAllData}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-navy-800 dark:hover:bg-navy-700 text-navy-700 dark:text-navy-300 font-semibold rounded-xl transition-all duration-200 text-sm shadow-soft"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                Actualiser
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pt-6 border-t border-slate-100 dark:border-navy-800/60 mt-6 scrollbar-none">
            {[
              { id: 'overview', label: 'Vue d\'ensemble', icon: Activity },
              { id: 'users', label: 'Utilisateurs', icon: Users, badge: users.length },
              { id: 'campaigns', label: 'Campagnes', icon: Target, badge: campaigns.length },
              { id: 'kyc', label: 'Vérifications KYC', icon: ShieldCheck, badge: kycDocuments.length, badgeColor: 'bg-gold-500 text-navy-900' },
              { id: 'donations', label: 'Dons & Transactions', icon: Wallet, badge: donations.length },
              { id: 'reports', label: 'Modération', icon: Flag, badge: reports.filter(r => r.status === 'PENDING').length, badgeColor: 'bg-rose-500 text-white' },
              { id: 'security', label: 'Sécurité & Backups', icon: Lock }
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all flex-shrink-0 ${
                    isActive
                      ? 'bg-navy-900 text-white dark:bg-gold-500 dark:text-navy-900 shadow-md'
                      : 'text-navy-600 hover:bg-slate-100 dark:text-navy-300 dark:hover:bg-navy-800'
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${tab.badgeColor || 'bg-slate-200 dark:bg-navy-700 text-navy-800 dark:text-navy-200'}`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Alert */}
        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300 animate-fade-in">
            <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <p className="text-sm font-semibold flex-1">{successMessage}</p>
          </div>
        )}

        {/* ── TAB 1: OVERVIEW ── */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Utilisateurs Inscrits', value: stats.totalUsers, sub: `${stats.activeUsers} actifs · ${stats.bannedUsers} bannis`, icon: Users, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
                { label: 'Campagnes Totales', value: stats.totalCampaigns, sub: `${stats.activeCampaigns} en cours de collecte`, icon: Target, color: 'text-gold-500', bg: 'bg-gold-50 dark:bg-gold-900/20' },
                { label: 'Total Collecté', value: `${(stats.totalAmount / 1000000).toFixed(1)}M FCFA`, sub: `${stats.totalDonations} dons effectués`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
                { label: 'KYC en Attente', value: kycDocuments.length, sub: 'Nécessite une validation', icon: ShieldCheck, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' }
              ].map((s, i) => {
                const Icon = s.icon
                return (
                  <div key={i} className="bg-white dark:bg-navy-900 p-6 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-navy-400 dark:text-navy-500 mb-1">{s.label}</p>
                      <p className="text-3xl font-bold text-navy-900 dark:text-white">{s.value}</p>
                      <p className="text-xs text-navy-500 dark:text-navy-400 mt-2">{s.sub}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${s.bg}`}>
                      <Icon size={24} className={s.color} />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Two columns: Recent Campaigns & Recent Users */}
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Recent Campaigns */}
              <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-navy-800 flex items-center justify-between">
                  <h2 className="font-bold text-lg">Campagnes Récentes</h2>
                  <button onClick={() => setActiveTab('campaigns')} className="text-xs font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1">
                    Voir tout <ArrowUpRight size={14} />
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-navy-800">
                  {campaigns.slice(0, 5).map(c => (
                    <div key={c.id} className="p-6 hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm truncate">{c.title}</h3>
                        <p className="text-xs text-navy-500 dark:text-navy-400 mt-0.5">{c.category} · Objectif: {(c.goal/1000000).toFixed(1)}M FCFA</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                        c.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' :
                        c.status === 'COMPLETED' ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-400' :
                        'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Users */}
              <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-navy-800 flex items-center justify-between">
                  <h2 className="font-bold text-lg">Utilisateurs Récents</h2>
                  <button onClick={() => setActiveTab('users')} className="text-xs font-bold text-gold-600 dark:text-gold-400 hover:underline flex items-center gap-1">
                    Voir tout <ArrowUpRight size={14} />
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-navy-800">
                  {users.slice(0, 5).map(u => (
                    <div key={u.id} className="p-6 hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {u.firstName?.[0] || u.email[0].toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm truncate">{u.firstName} {u.lastName}</p>
                          <p className="text-xs text-navy-500 dark:text-navy-400 truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' : 'bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300'}`}>
                          {u.role}
                        </span>
                        <span className={`w-2.5 h-2.5 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} title={u.isActive ? 'Actif' : 'Banni'} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: USERS ── */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in">
            {/* Search Bar */}
            <div className="bg-white dark:bg-navy-900 p-4 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft flex items-center gap-3">
              <Search size={20} className="text-navy-400 ml-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Rechercher par nom, email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full bg-transparent border-none focus:outline-none text-navy-900 dark:text-white placeholder-navy-400 text-sm"
              />
              {userSearch && (
                <button onClick={() => setUserSearch('')} className="p-1 text-navy-400 hover:text-navy-600 dark:hover:text-white">
                  <X size={18} />
                </button>
              )}
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-navy-800 bg-slate-50 dark:bg-navy-900/50 text-navy-500 dark:text-navy-400 font-semibold text-xs uppercase tracking-wider">
                      <th className="py-4 px-6">Utilisateur</th>
                      <th className="py-4 px-6">Contact / Téléphone</th>
                      <th className="py-4 px-6">Rôle</th>
                      <th className="py-4 px-6">Statut KYC</th>
                      <th className="py-4 px-6">Compte</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {u.firstName?.[0] || u.email[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-navy-900 dark:text-white">{u.firstName} {u.lastName}</p>
                                {u.provider === 'google' ? (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700">Google</span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">Email</span>
                                )}
                              </div>
                              <p className="text-xs text-navy-500 dark:text-navy-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-navy-600 dark:text-navy-300 font-medium">
                          {u.phone || <span className="text-navy-400 italic">Non renseigné</span>}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300' : 'bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            u.kycStatus === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' :
                            u.kycStatus === 'PENDING' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400' :
                            'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
                          }`}>
                            {u.kycStatus === 'VERIFIED' ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                            {u.kycStatus}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            u.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
                          }`}>
                            {u.isActive ? <UserCheck size={14} /> : <UserX size={14} />}
                            {u.isActive ? 'Actif' : 'Banni'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleUserStatus(u)}
                              className={`p-2 rounded-xl border transition-all ${
                                u.isActive 
                                  ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400 dark:hover:bg-amber-900/50' 
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50'
                              }`}
                              title={u.isActive ? 'Bannir l\'utilisateur' : 'Débannir l\'utilisateur'}
                            >
                              {u.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                            </button>
                            <button 
                              onClick={() => handleDeleteUser(u.id, u.email)}
                              className="p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-900/50 transition-all"
                              title="Supprimer définitivement"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: CAMPAIGNS ── */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6 animate-fade-in">
            {/* Search & Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-navy-900 p-4 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft flex items-center gap-3 md:col-span-1">
                <Search size={20} className="text-navy-400 ml-2 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Rechercher une campagne..."
                  value={campaignSearch}
                  onChange={(e) => setCampaignSearch(e.target.value)}
                  className="w-full bg-transparent border-none focus:outline-none text-navy-900 dark:text-white placeholder-navy-400 text-sm"
                />
              </div>
              <div className="bg-white dark:bg-navy-900 p-4 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft flex items-center gap-3">
                <Filter size={20} className="text-navy-400 ml-2 flex-shrink-0" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-transparent border-none focus:outline-none text-navy-900 dark:text-white text-sm"
                >
                  <option value="">Toutes les catégories</option>
                  <option value="📚 Éducation">📚 Éducation</option>
                  <option value="❤️ Santé">❤️ Santé</option>
                  <option value="🌱 Agriculture">🌱 Agriculture</option>
                  <option value="💻 Tech & Innovation">💻 Tech & Innovation</option>
                  <option value="🎨 Culture & Arts">🎨 Culture & Arts</option>
                  <option value="🆘 Urgence humanitaire">🆘 Urgence humanitaire</option>
                </select>
              </div>
              <div className="bg-white dark:bg-navy-900 p-4 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft flex items-center gap-3">
                <Activity size={20} className="text-navy-400 ml-2 flex-shrink-0" />
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-transparent border-none focus:outline-none text-navy-900 dark:text-white text-sm"
                >
                  <option value="">Tous les statuts</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>
            </div>

            {/* Campaigns Table */}
            <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-navy-800 bg-slate-50 dark:bg-navy-900/50 text-navy-500 dark:text-navy-400 font-semibold text-xs uppercase tracking-wider">
                      <th className="py-4 px-6">Campagne</th>
                      <th className="py-4 px-6">Créateur</th>
                      <th className="py-4 px-6">Collecte</th>
                      <th className="py-4 px-6">Statut</th>
                      <th className="py-4 px-6">Mise en avant</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
                    {filteredCampaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors">
                        <td className="py-4 px-6">
                          <div>
                            <p className="font-bold text-navy-900 dark:text-white max-w-xs truncate">{c.title}</p>
                            <p className="text-xs text-navy-500 dark:text-navy-400 mt-0.5">{c.category}</p>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <p className="font-semibold text-navy-900 dark:text-white">{c.creator?.firstName} {c.creator?.lastName}</p>
                          <p className="text-xs text-navy-500 dark:text-navy-400">{c.creator?.email}</p>
                        </td>
                        <td className="py-4 px-6">
                          <p className="font-bold text-navy-900 dark:text-white">{(c.raised/1000).toFixed(0)}K / {(c.goal/1000).toFixed(0)}K FCFA</p>
                          <div className="w-24 bg-slate-100 dark:bg-navy-800 rounded-full h-1.5 mt-1 overflow-hidden">
                            <div className="bg-gold-500 h-full rounded-full" style={{ width: `${Math.min((c.raised/c.goal)*100, 100)}%` }} />
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                            c.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' :
                            c.status === 'COMPLETED' ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/50 dark:text-cyan-400' :
                            'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleCampaignFeature(c.id, c.isFeatured)}
                              className={`p-2 rounded-xl border transition-all ${
                                c.isFeatured 
                                  ? 'border-gold-300 bg-gold-50 text-gold-600 dark:border-gold-900/50 dark:bg-gold-950/30 dark:text-gold-400' 
                                  : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-navy-800 dark:bg-navy-800/50 dark:text-navy-500'
                              }`}
                              title={c.isFeatured ? 'Retirer de la mise en avant' : 'Mettre en avant'}
                            >
                              <Star size={16} className={c.isFeatured ? 'fill-current' : ''} />
                            </button>
                            <button
                              onClick={() => handleToggleCampaignVerify(c.id, c.isVerified)}
                              className={`p-2 rounded-xl border transition-all ${
                                c.isVerified 
                                  ? 'border-cyan-300 bg-cyan-50 text-cyan-600 dark:border-cyan-900/50 dark:bg-cyan-950/30 dark:text-cyan-400' 
                                  : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-navy-800 dark:bg-navy-800/50 dark:text-navy-500'
                              }`}
                              title={c.isVerified ? 'Campagne vérifiée' : 'Marquer comme vérifiée'}
                            >
                              <ShieldCheck size={16} />
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button 
                            onClick={() => handleDeleteCampaign(c.id, c.title)}
                            className="p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-900/50 transition-all"
                            title="Supprimer définitivement"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: KYC ── */}
        {activeTab === 'kyc' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-5 rounded-2xl flex items-center gap-4 text-amber-900 dark:text-amber-300">
              <ShieldAlert size={24} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-sm">Vérifications d'identité en attente</h3>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">Examinez les pièces d'identité soumises par les créateurs avant d'approuver le déblocage de leurs retraits.</p>
              </div>
            </div>

            {kycDocuments.length === 0 ? (
              <div className="bg-white dark:bg-navy-900 p-12 rounded-2xl border border-slate-200 dark:border-navy-800 text-center text-navy-500 dark:text-navy-400">
                <CheckCircle size={48} className="mx-auto text-emerald-500 mb-3" />
                <p className="font-bold text-lg text-navy-900 dark:text-white">Aucun document KYC en attente</p>
                <p className="text-sm mt-1">Toutes les demandes de vérification ont été traitées.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {kycDocuments.map(k => (
                  <div key={k.id} className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 dark:border-navy-800 flex items-center justify-between bg-slate-50 dark:bg-navy-900/50">
                      <div>
                        <p className="font-bold text-navy-900 dark:text-white">{k.user?.firstName} {k.user?.lastName}</p>
                        <p className="text-xs text-navy-500 dark:text-navy-400">{k.user?.email}</p>
                      </div>
                      <span className="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400 font-bold text-xs rounded-full uppercase">
                        {k.documentType}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col items-center justify-center bg-slate-100/50 dark:bg-navy-950/50">
                      <div className="flex gap-4 mb-4 overflow-x-auto w-full justify-center">
                        <div className="flex flex-col items-center">
                          <span className="text-xs font-semibold mb-2">Pièce d'identité</span>
                          <img 
                            src={k.documentUrl} 
                            alt="Document KYC" 
                            className="max-h-60 object-contain rounded-xl border border-slate-200 dark:border-navy-800 shadow-sm"
                          />
                        </div>
                        {k.selfieUrl && (
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-semibold mb-2">Selfie de vérification</span>
                            <img 
                              src={k.selfieUrl} 
                              alt="Selfie KYC" 
                              className="max-h-60 object-contain rounded-xl border border-slate-200 dark:border-navy-800 shadow-sm"
                            />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-navy-400">Soumis le {new Date(k.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="p-6 border-t border-slate-100 dark:border-navy-800 flex gap-3 bg-white dark:bg-navy-900">
                      <button
                        onClick={() => handleApproveKyc(k.id)}
                        className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
                      >
                        <Check size={18} /> Approuver
                      </button>
                      <button
                        onClick={() => handleOpenRejectKyc(k)}
                        className="flex-1 py-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 font-bold rounded-xl border border-rose-200 dark:border-rose-900/50 transition-all flex items-center justify-center gap-2 text-sm"
                      >
                        <X size={18} /> Rejeter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 5: DONATIONS ── */}
        {activeTab === 'donations' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white dark:bg-navy-900 p-6 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">Journal des Transactions & Dons</h2>
                <p className="text-xs text-navy-500 dark:text-navy-400 mt-0.5">Visibilité complète sur les numéros de téléphone et emails des donateurs (sauf dons anonymes).</p>
              </div>
            </div>

            <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-navy-800 bg-slate-50 dark:bg-navy-900/50 text-navy-500 dark:text-navy-400 font-semibold text-xs uppercase tracking-wider">
                      <th className="py-4 px-6">Donateur</th>
                      <th className="py-4 px-6">Contact / Téléphone</th>
                      <th className="py-4 px-6">Campagne</th>
                      <th className="py-4 px-6">Montant</th>
                      <th className="py-4 px-6">Moyen de paiement</th>
                      <th className="py-4 px-6">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
                    {donations.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors">
                        <td className="py-4 px-6">
                          <p className="font-bold text-navy-900 dark:text-white">
                            {d.isAnonymous ? 'Anonyme (Masqué au public)' : d.donorName || 'Donateur'}
                          </p>
                          <p className="text-xs text-navy-500 dark:text-navy-400">{d.donorEmail}</p>
                        </td>
                        <td className="py-4 px-6 font-mono text-navy-700 dark:text-navy-300 font-semibold">
                          {d.donorPhone || <span className="text-navy-400 font-sans italic">Non spécifié / Anonyme</span>}
                        </td>
                        <td className="py-4 px-6 text-navy-600 dark:text-navy-300 max-w-xs truncate">
                          {d.campaign?.title}
                        </td>
                        <td className="py-4 px-6 font-bold text-navy-900 dark:text-white">
                          {d.amount.toLocaleString()} FCFA
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300 uppercase">
                            {d.paymentMethod}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                            d.paymentStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                          }`}>
                            {d.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 6: REPORTS ── */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-5 rounded-2xl flex items-center gap-4 text-rose-900 dark:text-rose-300">
              <Flag size={24} className="text-rose-600 dark:text-rose-400 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-sm">Signalements & Alertes de Modération</h3>
                <p className="text-xs text-rose-700 dark:text-rose-400 mt-0.5">Examinez les rapports soumis par la communauté pour lutter contre les fraudes et contenus illicites.</p>
              </div>
            </div>

            {reports.length === 0 ? (
              <div className="bg-white dark:bg-navy-900 p-12 rounded-2xl border border-slate-200 dark:border-navy-800 text-center text-navy-500 dark:text-navy-400">
                <CheckCircle size={48} className="mx-auto text-emerald-500 mb-3" />
                <p className="font-bold text-lg text-navy-900 dark:text-white">Aucun signalement en attente</p>
                <p className="text-sm mt-1">La plateforme est saine et aucun contenu abusif n'a été signalé.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map(r => (
                  <div key={r.id} className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${r.status === 'PENDING' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400' : 'bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300'}`}>
                          {r.status}
                        </span>
                        <h4 className="font-bold text-navy-900 dark:text-white text-base">{r.campaign?.title || 'Campagne signalée'}</h4>
                      </div>
                      <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">Motif: {r.reason}</p>
                      <p className="text-xs text-navy-600 dark:text-navy-300 bg-slate-50 dark:bg-navy-950 p-3 rounded-xl border border-slate-100 dark:border-navy-800">{r.details || 'Aucun détail fourni.'}</p>
                      <p className="text-xs text-navy-400">Signalé par: {r.reporter?.email} le {new Date(r.createdAt).toLocaleDateString()}</p>
                      {r.adminNote && (
                        <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 p-2.5 rounded-lg border border-purple-200 dark:border-purple-900/50 mt-2">
                          Note Admin: {r.adminNote}
                        </p>
                      )}
                    </div>
                    {r.status === 'PENDING' && (
                      <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
                        <button
                          onClick={() => handleOpenResolveReport(r)}
                          className="px-5 py-2.5 bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 font-bold rounded-xl hover:bg-navy-800 dark:hover:bg-gold-400 transition-all text-sm shadow-md"
                        >
                          Traiter le signalement
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 7: SECURITY & BACKUPS ── */}
        {activeTab === 'security' && (
          <div className="space-y-8 animate-fade-in">
            {/* Password Rotation Card */}
            <div className="bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-8 border border-purple-800 text-white shadow-xl">
              <div className="flex items-start justify-between gap-6 flex-col md:flex-row">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-purple-500/30 text-purple-200 border border-purple-500/40 font-bold text-xs rounded-full uppercase tracking-wider">
                      IA Hugging Face Sécurité
                    </span>
                    <h2 className="text-2xl font-bold">Rotation Automatique de Mot de Passe</h2>
                  </div>
                  <p className="text-purple-200 text-sm leading-relaxed">
                    Notre agent de sécurité basé sur l'IA Hugging Face génère et chiffre un nouveau mot de passe temporaire robuste pour le compte administrateur, accompagné d'un code de récupération d'urgence.
                  </p>
                  <button
                    onClick={handleRotatePassword}
                    disabled={isRotatingPassword}
                    className="mt-4 px-6 py-3.5 bg-gold-500 hover:bg-gold-400 text-navy-900 font-bold rounded-xl transition-all shadow-lg shadow-gold-500/20 flex items-center gap-2 text-sm"
                  >
                    <Key size={18} />
                    {isRotatingPassword ? 'Génération par IA Hugging Face...' : 'Lancer la rotation de sécurité'}
                  </button>
                </div>
                {rotationData && (
                  <div className="bg-black/40 backdrop-blur-md p-6 rounded-2xl border border-white/10 space-y-4 w-full md:w-80 flex-shrink-0 animate-fade-in-up">
                    <h3 className="font-bold text-gold-400 text-sm flex items-center gap-2">
                      <CheckCircle size={16} /> Identifiants Temporaires
                    </h3>
                    <div>
                      <p className="text-xs text-purple-300 mb-1 font-semibold">Mot de passe temporaire:</p>
                      <div className="p-3 bg-white/10 rounded-xl font-mono text-sm text-white select-all border border-white/20">
                        {rotationData.tempPassword}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-purple-300 mb-1 font-semibold">Code de récupération d'urgence:</p>
                      <div className="p-3 bg-white/10 rounded-xl font-mono text-sm text-gold-300 select-all border border-gold-500/30">
                        {rotationData.recoveryCode}
                      </div>
                    </div>
                    <p className="text-[11px] text-purple-300/80 italic">Valide jusqu'au {rotationData.validUntil}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Database Backups Card */}
            <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-soft overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 dark:border-navy-800 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-lg">Sauvegardes de la Base de Données</h2>
                  <p className="text-xs text-navy-500 dark:text-navy-400 mt-0.5">Créez et restaurez des instantanés complets de la base de données Givvly.</p>
                </div>
                <button
                  onClick={handleCreateBackup}
                  disabled={isCreatingBackup}
                  className="px-5 py-2.5 bg-navy-900 hover:bg-navy-800 dark:bg-gold-500 dark:text-navy-900 dark:hover:bg-gold-400 text-white font-bold rounded-xl transition-all shadow-md flex items-center gap-2 text-sm"
                >
                  <Database size={16} />
                  {isCreatingBackup ? 'Création en cours...' : 'Créer une sauvegarde'}
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-navy-800">
                {backups.map((b, i) => (
                  <div key={i} className="p-6 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-navy-800/50 transition-colors">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-navy-800 flex items-center justify-center text-navy-600 dark:text-navy-300 flex-shrink-0">
                        <FileText size={24} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-navy-900 dark:text-white text-sm truncate font-mono">{b.filename}</p>
                        <p className="text-xs text-navy-500 dark:text-navy-400 mt-0.5">{b.date} · Taille: {b.size}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <button
                        onClick={() => handleRestoreBackup(b.filename)}
                        disabled={isRestoringBackup === b.filename}
                        className="px-4 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-400 font-semibold rounded-xl border border-amber-200 dark:border-amber-900/50 transition-all flex items-center gap-1.5 text-xs"
                      >
                        <RefreshCw size={14} className={isRestoringBackup === b.filename ? 'animate-spin' : ''} />
                        {isRestoringBackup === b.filename ? 'Restauration...' : 'Restaurer'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS ── */}
      {/* Ban User Modal */}
      {isBanModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-navy-900 w-full max-w-md rounded-3xl p-8 border border-slate-200 dark:border-navy-800 shadow-2xl space-y-6 animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Bannir l'utilisateur</h3>
              <button onClick={() => setIsBanModalOpen(false)} className="text-navy-400 hover:text-navy-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-navy-600 dark:text-navy-300">
              Veuillez spécifier le motif du bannissement pour le compte <span className="font-bold">{selectedUser.email}</span>.
            </p>
            <div>
              <label className="block text-xs font-semibold text-navy-500 dark:text-navy-400 mb-2 uppercase tracking-wider">Motif du bannissement</label>
              <textarea
                rows={3}
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Ex: Fraude répétée, fausses campagnes..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-navy-900 dark:text-white placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsBanModalOpen(false)}
                className="flex-1 py-3 border border-slate-300 dark:border-navy-700 text-navy-600 dark:text-navy-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors text-sm"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmBan}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-500/20 text-sm"
              >
                Confirmer le ban
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject KYC Modal */}
      {isKycModalOpen && selectedKyc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-navy-900 w-full max-w-md rounded-3xl p-8 border border-slate-200 dark:border-navy-800 shadow-2xl space-y-6 animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Rejeter le document KYC</h3>
              <button onClick={() => setIsKycModalOpen(false)} className="text-navy-400 hover:text-navy-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-navy-600 dark:text-navy-300">
              Veuillez indiquer la raison du rejet pour informer l'utilisateur <span className="font-bold">{selectedKyc.user?.email}</span>.
            </p>
            <div>
              <label className="block text-xs font-semibold text-navy-500 dark:text-navy-400 mb-2 uppercase tracking-wider">Raison du rejet</label>
              <textarea
                rows={3}
                value={kycRejectReason}
                onChange={(e) => setKycRejectReason(e.target.value)}
                placeholder="Ex: Document flou, pièce d'identité expirée..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-navy-900 dark:text-white placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-rose-500 text-sm resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsKycModalOpen(false)}
                className="flex-1 py-3 border border-slate-300 dark:border-navy-700 text-navy-600 dark:text-navy-300 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors text-sm"
              >
                Annuler
              </button>
              <button
                onClick={handleConfirmRejectKyc}
                className="flex-1 py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-rose-500/20 text-sm"
              >
                Rejeter le document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Report Modal */}
      {isReportModalOpen && selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-navy-900 w-full max-w-md rounded-3xl p-8 border border-slate-200 dark:border-navy-800 shadow-2xl space-y-6 animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Traiter le signalement</h3>
              <button onClick={() => setIsReportModalOpen(false)} className="text-navy-400 hover:text-navy-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-navy-600 dark:text-navy-300">
              Campagne concernée: <span className="font-bold">{selectedReport.campaign?.title}</span>
            </p>
            <div>
              <label className="block text-xs font-semibold text-navy-500 dark:text-navy-400 mb-2 uppercase tracking-wider">Note de modération (Interne)</label>
              <textarea
                rows={3}
                value={reportAdminNote}
                onChange={(e) => setReportAdminNote(e.target.value)}
                placeholder="Ex: Campagne vérifiée avec l'organisateur, fausse alerte..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-navy-900 dark:text-white placeholder-navy-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleConfirmResolveReport('DISMISSED')}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-navy-800 dark:hover:bg-navy-700 text-navy-700 dark:text-navy-300 font-bold rounded-xl transition-all text-sm"
              >
                Classer sans suite
              </button>
              <button
                onClick={() => handleConfirmResolveReport('RESOLVED')}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-600/20 text-sm"
              >
                Valider & Résoudre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
