import { Link, useNavigate } from '@tanstack/react-router'
import React, { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:3333/api/v1'

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'overview'>('overview')
  const [user, setUser] = useState<any>(null)
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [recentDonations, setRecentDonations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Premium Modal
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [premiumPhone, setPremiumPhone] = useState('')
  const [premiumLoading, setPremiumLoading] = useState(false)
  const [premiumSuccess, setPremiumSuccess] = useState('')
  const [premiumError, setPremiumError] = useState('')



  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        navigate({ to: '/auth/login' })
        return
      }

      try {
        // Fetch real user profile
        const userResponse = await axios.get(`${API_URL}/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000, // 1 minute
        })
        const userData = userResponse.data.user
        setUser(userData)

        // Fetch campaigns
        const campaignsResponse = await axios.get(`${API_URL}/campaigns`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000, // 1 minute
        })
        setCampaigns(campaignsResponse.data.campaigns || [])

        // Fetch donations
        const donationsResponse = await axios.get(`${API_URL}/donations`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000, // 1 minute
        })
        setRecentDonations(donationsResponse.data.donations || [])
      } catch (error: any) {
        // console.error('Error fetching dashboard data:', error)
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token')
          navigate({ to: '/auth/login' })
        }
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [navigate])

  const totalRaised = campaigns.reduce((s, c) => s + (c.currentAmount || 0), 0)
  const totalDonors = campaigns.reduce((s, c) => s + (c.donorsCount || 0), 0)

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    setPremiumLoading(true)
    setPremiumError('')
    try {
      const token = localStorage.getItem('auth_token')
      const response = await axios.post(`${API_URL}/premium/subscribe`, {
        phone: premiumPhone
      }, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 60000, // 1 minute
      })
      setUser(response.data.user)
      setPremiumSuccess('Félicitations ! Vous êtes désormais Premium.')
      setTimeout(() => setShowPremiumModal(false), 2000)
    } catch (error: any) {
      setPremiumError(error.response?.data?.message || 'Erreur lors du paiement.')
    } finally {
      setPremiumLoading(false)
    }
  }



  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 flex items-center justify-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-slate-200 dark:border-navy-800 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-t-gold-500 border-r-gold-500 rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 transition-colors duration-200">
      {/* Premium Gradient Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-950 to-slate-900 text-white dark:border-b dark:border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {user?.profilePictureUrl ? (
                <img
                  src={user.profilePictureUrl}
                  alt="Profile"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-gold-500/50 shadow-lg"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-gold-400 to-amber-600 flex items-center justify-center text-navy-950 font-bold text-2xl shadow-lg border border-gold-300">
                  {(user?.firstName || '?')[0].toUpperCase()}{(user?.lastName || '?')[0].toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {user?.firstName || 'Utilisateur'} {user?.lastName || ''}
                  </h1>
                  {user?.isPremium && (
                    <span className="px-2 py-0.5 bg-gold-500 text-navy-950 font-black text-[10px] uppercase rounded-full tracking-wider animate-pulse">
                      Premium
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-sm mt-1">{user?.email}</p>
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <span className={`px-2 py-0.5 rounded-full font-semibold border ${
                    user?.kycStatus === 'VERIFIED'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : user?.kycStatus === 'PENDING'
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  }`}>
                    KYC : {user?.kycStatus === 'VERIFIED' ? 'Vérifié' : user?.kycStatus === 'PENDING' ? 'En attente' : 'Rejeté'}
                  </span>
                  <span className="text-slate-400">
                    Membre depuis le : {new Date(user?.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <Link
                to="/campaigns/create"
                className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-gold-500 to-amber-600 hover:from-gold-400 hover:to-amber-500 text-navy-950 font-bold rounded-xl shadow-md transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Lancer une campagne
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-6 mt-8 sm:mt-12 border-b border-white/10 text-sm">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-4 font-bold transition-all relative ${
                activeTab === 'overview' ? 'text-gold-500' : 'text-slate-400 hover:text-white'
              }`}
            >
              Tableau de bord
              {activeTab === 'overview' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-500 rounded-full" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' ? (
          <div className="space-y-8 animate-fadeIn">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[
                { label: 'Total collecté', value: `${(totalRaised / 1000).toFixed(0)}K FCFA`, icon: '💰', color: 'from-amber-500 to-yellow-500' },
                { label: 'Donateurs distincts', value: totalDonors.toString(), icon: '👥', color: 'from-cyan-500 to-blue-500' },
                { label: 'Campagnes actives', value: campaigns.filter(c => c.status === 'ACTIVE').length.toString(), icon: '🚀', color: 'from-emerald-500 to-teal-500' },
                { label: 'Taux de succès', value: '78%', icon: '⭐', color: 'from-purple-500 to-indigo-500' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white dark:bg-navy-900 rounded-2xl p-5 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-navy-500 mb-1">{stat.label}</p>
                      <p className="text-xl sm:text-2xl font-black text-navy-900 dark:text-white">{stat.value}</p>
                    </div>
                    <span className="text-2xl w-10 h-10 rounded-xl bg-slate-100 dark:bg-navy-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {stat.icon}
                    </span>
                  </div>
                  <div className="absolute top-0 right-0 -mr-6 -mt-6 w-16 h-16 bg-gradient-to-br opacity-5 rounded-full group-hover:scale-150 transition-transform" />
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Campaigns Section */}
              <div className="lg:col-span-2 bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 dark:border-navy-800 flex items-center justify-between">
                  <h2 className="font-extrabold text-navy-900 dark:text-white text-base">Mes campagnes de collecte</h2>
                  <Link to="/campaigns" className="text-xs font-bold text-gold-500 hover:text-gold-600 transition-colors">
                    Voir toutes →
                  </Link>
                </div>

                {campaigns.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <div className="text-4xl mb-4">📣</div>
                    <p className="text-slate-500 dark:text-navy-400 mb-6 font-medium">Vous n'avez lancé aucune campagne pour le moment.</p>
                    <Link
                      to="/campaigns/create"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-950 dark:bg-gold-500 hover:bg-navy-900 dark:hover:bg-gold-400 text-white dark:text-navy-950 font-bold rounded-xl transition-all"
                    >
                      Lancer mon premier projet
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-navy-800/60">
                    {campaigns.map((c) => {
                      const pct = Math.round(((c.currentAmount || 0) / (c.targetAmount || 1)) * 100)
                      return (
                        <div key={c.id} className="px-6 py-5 hover:bg-slate-50/50 dark:hover:bg-navy-850/20 transition-all">
                          <div className="flex items-start justify-between mb-3 gap-4">
                            <div>
                              <h3 className="font-bold text-navy-900 dark:text-white text-sm hover:text-gold-500 transition-colors">
                                {c.title}
                              </h3>
                              <p className="text-xs text-slate-400 dark:text-navy-500 mt-1">
                                {c.donorsCount || 0} donateur(s) · créé le {new Date(c.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                              </p>
                            </div>
                            <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${
                              c.status === 'COMPLETED'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 dark:text-emerald-400'
                                : 'bg-gold-500/10 border-gold-500/20 text-gold-600 dark:text-gold-400'
                            }`}>
                              {c.status === 'COMPLETED' ? 'Terminée' : 'Active'}
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-navy-950 dark:text-white">
                                {c.currentAmount?.toLocaleString('fr-FR')} FCFA collectés
                              </span>
                              <span className="text-slate-400 dark:text-navy-500">
                                {pct}% de {c.targetAmount?.toLocaleString('fr-FR')} FCFA
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-navy-800 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all duration-500 ${
                                  c.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-gold-500'
                                }`}
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Sidebar Info & Recent Donations */}
              <div className="space-y-8">
                {/* Premium Banner */}
                <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-gold-500/10 w-24 h-24 rounded-full -mr-8 -mt-8" />
                  <h3 className="font-extrabold text-navy-900 dark:text-white text-base flex items-center gap-2">
                    <span>🌟</span> Compte Premium
                  </h3>
                  {user?.isPremium ? (
                    <div className="mt-3">
                      <p className="text-xs text-slate-500 dark:text-navy-400 leading-relaxed">
                        Votre abonnement est actif. Vous profitez de retraits instantanés (24h) et de frais de plateforme de seulement 2.5%.
                      </p>
                      <div className="mt-4 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs rounded-xl inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        Abonnement Actif
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <p className="text-xs text-slate-500 dark:text-navy-400 leading-relaxed">
                        Bénéficiez de frais réduits à 2.5% au lieu de 5% et de retraits express en 24h ouvrées.
                      </p>
                      <button
                        onClick={() => setShowPremiumModal(true)}
                        className="mt-4 w-full py-2.5 bg-navy-950 dark:bg-navy-800 hover:bg-navy-900 dark:hover:bg-navy-750 text-white font-bold text-xs rounded-xl transition-all border border-navy-800 dark:border-navy-750 hover:border-gold-500"
                      >
                        Devenir Premium (5 000 FCFA)
                      </button>
                    </div>
                  )}
                </div>

                {/* Donations Card */}
                <div className="bg-white dark:bg-navy-900 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm overflow-hidden">
                  <div className="px-6 py-5 border-b border-slate-100 dark:border-navy-800">
                    <h2 className="font-extrabold text-navy-900 dark:text-white text-base">Contributions reçues</h2>
                  </div>
                  {recentDonations.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-xs text-slate-400 dark:text-navy-500">Aucun don reçu pour le moment.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-navy-800/60">
                      {recentDonations.slice(0, 5).map((d) => (
                        <div key={d.id} className="px-6 py-4 flex items-center gap-3 hover:bg-slate-50/50 dark:hover:bg-navy-850/20 transition-all">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-navy-800 flex items-center justify-center text-xs font-black text-navy-900 dark:text-white border border-slate-200 dark:border-navy-750 flex-shrink-0">
                            {d.isAnonymous ? '?' : (d.donorFirstName || '?')[0].toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-navy-900 dark:text-white truncate">
                              {d.isAnonymous ? 'Donateur Anonyme' : `${d.donorFirstName} ${d.donorLastName}`}
                            </p>
                            <p className="text-[10px] text-slate-400 dark:text-navy-500 truncate mt-0.5">
                              Le {new Date(d.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 flex-shrink-0">
                            +{d.amount?.toLocaleString('fr-FR')} F
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-gradient-to-br from-navy-900 to-navy-950 rounded-2xl p-6 border border-navy-850 shadow-lg text-white">
              <h2 className="font-extrabold text-sm uppercase tracking-wider text-slate-400 mb-4">Actions rapides</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Vérifier mon identité (KYC)', icon: '🔐', to: '/kyc' },
                  { label: 'Demander un retrait', icon: '💸', to: '/withdrawals' },
                  { label: 'Gérer mes campagnes', icon: '📤', to: '/campaigns' },
                  { label: 'Contacter le support', icon: '💬', to: '/contact' },
                ].map((action) => (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="flex flex-col items-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 hover:border-gold-500/40 transition-all group text-center"
                  >
                    <span className="text-3xl group-hover:scale-110 transition-transform duration-200">{action.icon}</span>
                    <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors">{action.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Premium Subscription Modal */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scaleIn">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-navy-800 flex justify-between items-center">
              <h3 className="font-extrabold text-navy-900 dark:text-white text-base">Abonnement GIVVLY Premium</h3>
              <button
                onClick={() => setShowPremiumModal(false)}
                className="text-slate-400 hover:text-navy-950 dark:hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              {premiumSuccess ? (
                <div className="text-center py-6">
                  <div className="text-5xl mb-4 animate-bounce">🌟</div>
                  <h4 className="text-lg font-black text-navy-900 dark:text-white mb-2">{premiumSuccess}</h4>
                  <p className="text-xs text-slate-400">Merci de faire confiance à GIVVLY !</p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-5">
                  <div className="bg-slate-50 dark:bg-navy-950 p-4 rounded-xl border border-slate-100 dark:border-navy-850">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Frais d'abonnement unique</p>
                    <p className="text-3xl font-black text-gold-500">5 000 FCFA</p>
                  </div>

                  {premiumError && (
                    <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold">
                      {premiumError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-navy-900 dark:text-white mb-2 uppercase tracking-wider">
                      Numéro Mobile Money (Orange, MTN, Wave, Moov)
                    </label>
                    <input
                      type="tel"
                      value={premiumPhone}
                      onChange={(e) => setPremiumPhone(e.target.value)}
                      placeholder="Ex: +221 77 123 45 67"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-250 dark:border-navy-750 bg-white dark:bg-navy-900 text-navy-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-gold-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={premiumLoading || !premiumPhone}
                    className="w-full py-3.5 bg-gradient-to-r from-gold-500 to-amber-600 text-navy-950 font-black rounded-xl text-xs uppercase tracking-wider shadow-lg hover:from-gold-400 hover:to-amber-500 disabled:opacity-50 transition-all"
                  >
                    {premiumLoading ? 'Validation du paiement...' : 'Payer et activer'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
