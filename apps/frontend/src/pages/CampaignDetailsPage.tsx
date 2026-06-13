import { useState } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { Button, Card, Badge, Avatar, Modal } from '@/components/UIComponents'
import { PaymentForm } from '@/components/PaymentForm'

export const CampaignDetailsPage: React.FC = () => {
  const { campaignId } = useParams({ from: '/campaigns/$campaignId' })
  const [showDonateModal, setShowDonateModal] = useState(false)
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportMotive, setReportMotive] = useState('')
  const [reportLoading, setReportLoading] = useState(false)
  const [reportSuccess, setReportSuccess] = useState('')
  const [reportError, setReportError] = useState('')

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault()
    setReportLoading(true)
    setReportError('')
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`http://localhost:3333/api/v1/campaigns/${campaignId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ motive: reportMotive })
      })
      const data = await res.json()
      if (res.ok) {
        setReportSuccess('Signalement envoyé avec succès.')
        setTimeout(() => setShowReportModal(false), 2000)
      } else {
        setReportError(data.message || 'Erreur lors du signalement (êtes-vous connecté ?)')
      }
    } catch (err) {
      setReportError('Erreur de connexion au serveur')
    } finally {
      setReportLoading(false)
    }
  }

  // Mock campaign data
  const campaign = {
    id: campaignId,
    title: 'École rurale au Burkina Faso',
    description:
      'Construction d\'une école primaire dans un village isolé du Burkina Faso pour donner accès à l\'éducation à 200 enfants.',
    category: 'Éducation',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign1',
    gallery: [
      'https://api.dicebear.com/7.x/avataaars/svg?seed=Gallery1',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=Gallery2',
      'https://api.dicebear.com/7.x/avataaars/svg?seed=Gallery3',
    ],
    goal: 5000000,
    raised: 3200000,
    donors: 245,
    daysLeft: 14,
    verified: true,
    creator: {
      name: 'Marie Diallo',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marie',
      role: 'Fondatrice, Education pour Tous',
      verified: true,
    },
    updates: [
      {
        date: '2024-01-15',
        title: 'Construction commencée !',
        content:
          'Les fondations de l\'école sont maintenant en place. Merci à tous nos donateurs !',
      },
      {
        date: '2024-01-10',
        title: 'Objectif 50% atteint',
        content:
          'Nous avons dépassé la moitié de notre objectif. C\'est incroyable !',
      },
    ],
    donors_list: [
      { name: 'Ahmed Hassan', amount: 500000 },
      { name: 'Fatou Ba', amount: 250000 },
      { name: 'Jean Dupont', amount: 100000 },
      { name: 'Aminata Sow', amount: 75000 },
    ],
  }

  const calculateProgress = (raised: number, goal: number) => {
    return Math.min((raised / goal) * 100, 100)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      notation: 'compact',
    }).format(amount)
  }

  const handleShare = async () => {
    const shareData = {
      title: campaign.title,
      text: `Découvrez cette campagne sur GIVVLY: ${campaign.title}`,
      url: window.location.href,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        // console.error('Erreur lors du partage:', err)
      }
    } else {
      // Fallback
      await navigator.clipboard.writeText(window.location.href)
      alert('Lien de la campagne copié dans le presse-papiers !')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900">
      {/* Header with Back Link */}
      <div className="bg-white dark:bg-navy-800 border-b border-slate-200 dark:border-navy-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/campaigns"
            className="inline-flex items-center text-navy-600 hover:text-navy-900 dark:text-navy-300 dark:hover:text-white transition-colors"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Retour aux campagnes
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Campaign Content */}
          <div className="lg:col-span-2">
            {/* Cover Image */}
            <div className="relative mb-6 rounded-xl overflow-hidden">
              <img
                src={campaign.image}
                alt={campaign.title}
                className="w-full h-96 object-cover"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <Badge variant="info">{campaign.category}</Badge>
                {campaign.verified && (
                  <Badge variant="success" size="sm">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 013.976-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Vérifié
                  </Badge>
                )}
              </div>
            </div>

            {/* Gallery */}
            {campaign.gallery.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-4">
                  Galerie
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {campaign.gallery.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Campaign Info */}
            <div className="mb-8">
              <h1 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
                {campaign.title}
              </h1>
              <p className="text-lg text-navy-600 dark:text-navy-300 mb-6 leading-relaxed">
                {campaign.description}
              </p>

              {/* Creator Info */}
              <Card className="p-6 mb-8">
                <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-4">
                  À propos du créateur
                </h3>
                <div className="flex items-center space-x-4">
                  <Avatar
                    src={campaign.creator.image}
                    alt={campaign.creator.name}
                    size="lg"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-navy-900 dark:text-white">
                        {campaign.creator.name}
                      </h4>
                      {campaign.creator.verified && (
                        <svg
                          className="w-5 h-5 text-blue-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 013.976-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <p className="text-sm text-navy-600 dark:text-navy-400">
                      {campaign.creator.role}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Updates Section */}
            {campaign.updates.length > 0 && (
              <div className="mb-8">
                <h3 className="text-2xl font-semibold text-navy-900 dark:text-white mb-6">
                  Mises à jour
                </h3>
                <div className="space-y-4">
                  {campaign.updates.map((update, index) => (
                    <Card key={index} className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-gold-100 dark:bg-gold-900/20 flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-6 h-6 text-gold-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                            />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-navy-900 dark:text-white">
                            {update.title}
                          </h4>
                          <p className="text-sm text-navy-600 dark:text-navy-400 mb-2">
                            {new Date(update.date).toLocaleDateString('fr-FR')}
                          </p>
                          <p className="text-navy-700 dark:text-navy-200">
                            {update.content}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Donors Section */}
            <div>
              <h3 className="text-2xl font-semibold text-navy-900 dark:text-white mb-6">
                Donateurs récents ({campaign.donors})
              </h3>
              <Card className="p-6 overflow-hidden relative" style={{ height: '300px' }}>
                <div className="absolute inset-0 p-6 flex flex-col gap-4 animate-marquee hover:[animation-play-state:paused]">
                  {/* Duplicating the list to create a seamless loop effect */}
                  {[...campaign.donors_list, ...campaign.donors_list].map((donor, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-3 border-b border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 rounded-lg px-4 shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar
                          initials={donor.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                          size="md"
                        />
                        <span className="font-medium text-navy-900 dark:text-white">
                          {donor.name}
                        </span>
                      </div>
                      <span className="font-semibold text-gold-600">
                        {formatCurrency(donor.amount)}
                      </span>
                    </div>
                  ))}
                </div>
                
                {/* CSS Inline for Marquee Animation */}
                <style dangerouslySetInnerHTML={{__html: `
                  @keyframes marquee {
                    0% { transform: translateY(0); }
                    100% { transform: translateY(-50%); }
                  }
                  .animate-marquee {
                    animation: marquee 15s linear infinite;
                  }
                `}} />
              </Card>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div>
            {/* Progress Card */}
            <Card className="sticky top-20 p-6 mb-6">
              {/* Progress */}
              <div className="mb-6">
                <div className="w-full bg-slate-200 dark:bg-navy-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-gold-400 to-gold-500 h-3 rounded-full transition-all duration-300"
                    style={{
                      width: `${calculateProgress(campaign.raised, campaign.goal)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="mb-6">
                <div className="mb-4">
                  <div className="text-3xl font-bold text-navy-900 dark:text-white">
                    {formatCurrency(campaign.raised)}
                  </div>
                  <div className="text-sm text-navy-600 dark:text-navy-400">
                    sur {formatCurrency(campaign.goal)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-navy-900 dark:text-white">
                      {campaign.donors}
                    </div>
                    <div className="text-sm text-navy-600 dark:text-navy-400">
                      Donateurs
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-navy-900 dark:text-white">
                      {campaign.daysLeft}
                    </div>
                    <div className="text-sm text-navy-600 dark:text-navy-400">
                      Jours restants
                    </div>
                  </div>
                </div>
              </div>

              {/* Donate Button */}
              <Button
                onClick={() => setShowDonateModal(true)}
                size="lg"
                fullWidth
                className="mb-4 bg-gold-500 hover:bg-gold-400 text-navy-900 font-semibold"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Faire un don
              </Button>

              {/* Share Button */}
              <Button onClick={handleShare} variant="secondary" size="lg" fullWidth>
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.684 13.342C9.589 12.938 10 12.502 10 12c0-.502-.41-.938-1.316-1.342m0 2.684a3 3 0 110-2.684m9.108-3.342c-.948.464-1.405.942-1.405 1.342 0 .502.457.938 1.405 1.342m0-2.684a3 3 0 010 2.684m1.414-6.414l2.121-2.121a1 1 0 00-1.414-1.414l-2.121 2.121A2 2 0 0017 8a2 2 0 01-2-2 2 2 0 00-2-2 2 2 0 00-2 2 2 2 0 01-2 2H3a1 1 0 00-1 1v14a1 1 0 001 1h14a1 1 0 001-1v-2a2 2 0 012-2 2 2 0 00-2-2z"
                  />
                </svg>
                Partager la campagne
              </Button>

              {/* Report Button */}
              <button onClick={() => setShowReportModal(true)} className="mt-4 w-full py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors font-semibold flex items-center justify-center gap-2">
                ⚠️ Signaler cette campagne
              </button>
            </Card>

            {/* Verification Info */}
            <Card className="p-6 bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900/30">
              <div className="flex gap-3">
                <svg
                  className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zm-11-1a1 1 0 11-2 0 1 1 0 012 0zm3 0a1 1 0 11-2 0 1 1 0 012 0zm3 0a1 1 0 11-2 0 1 1 0 012 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <div>
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100">
                    Campagne vérifiée
                  </h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Cette campagne a été vérifiée par notre équipe KYC.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Donation Modal */}
      <Modal
        isOpen={showDonateModal}
        onClose={() => setShowDonateModal(false)}
        title="Contribuer à la campagne"
        size="md"
      >
        <PaymentForm 
          campaignId={campaign.id} 
          campaignTitle={campaign.title} 
          onSuccess={() => {
            alert('Merci pour votre don !')
            setShowDonateModal(false)
          }}
          onError={(err) => alert(err)}
        />
      </Modal>

      {/* Report Modal */}
      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Signaler cette campagne">
        <form onSubmit={handleReport} className="space-y-4">
          {reportSuccess ? (
            <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-200">
              {reportSuccess}
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600 dark:text-navy-300">
                Si cette campagne vous semble frauduleuse, inappropriée ou viole nos conditions d'utilisation, veuillez nous en informer.
              </p>
              <div>
                <label className="block text-sm font-bold text-navy-900 dark:text-white mb-2">
                  Motif du signalement
                </label>
                <textarea
                  required
                  value={reportMotive}
                  onChange={(e) => setReportMotive(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-800 bg-slate-50 dark:bg-navy-900/50 focus:outline-none focus:ring-2 focus:ring-gold-500/50 min-h-[120px]"
                  placeholder="Veuillez justifier vos soupçons avec un maximum de détails..."
                />
              </div>
              {reportError && <div className="text-red-500 text-sm font-semibold">{reportError}</div>}
              <div className="flex gap-3 justify-end pt-2">
                <Button variant="secondary" onClick={() => setShowReportModal(false)} type="button">
                  Annuler
                </Button>
                <Button type="submit" disabled={reportLoading || !reportMotive}>
                  {reportLoading ? 'Envoi...' : 'Envoyer le signalement'}
                </Button>
              </div>
            </>
          )}
        </form>
      </Modal>

    </div>
  )
}
