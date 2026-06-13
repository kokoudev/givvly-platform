import { useState, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { Button, Card, Badge, FormInput, Select } from '@/components/UIComponents'

interface Campaign {
  id: string
  title: string
  category: string
  description: string
  image: string
  goal: number
  raised: number
  donors: number
  daysLeft: number
  featured?: boolean
  status: 'active' | 'completed' | 'upcoming'
}

export const CampaignsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Mock campaign data - replace with API call
  const mockCampaigns: Campaign[] = [
    {
      id: '1',
      title: 'École rurale au Burkina Faso',
      category: 'Éducation',
      description: 'Construction d\'une école primaire dans un village isolé',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign1',
      goal: 5000000,
      raised: 3200000,
      donors: 245,
      daysLeft: 14,
      featured: true,
      status: 'active',
    },
    {
      id: '2',
      title: 'Puits d\'eau pour village côtier',
      category: 'Eau & Assainissement',
      description: 'Forage d\'un puits pour fournir de l\'eau potable',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign2',
      goal: 2000000,
      raised: 1800000,
      donors: 156,
      daysLeft: 3,
      status: 'active',
    },
    {
      id: '3',
      title: 'Microentreprises féminines',
      category: 'Entrepreneuriat',
      description: 'Soutien au démarrage de 50 petits commerces',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign3',
      goal: 3000000,
      raised: 3000000,
      donors: 412,
      daysLeft: 0,
      status: 'completed',
    },
    {
      id: '4',
      title: 'Panneaux solaires pour clinique',
      category: 'Santé',
      description: 'Électrifier une clinique rurale avec l\'énergie solaire',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign4',
      goal: 4500000,
      raised: 1200000,
      donors: 89,
      daysLeft: 45,
      status: 'active',
    },
    {
      id: '5',
      title: 'Formation agricole innovante',
      category: 'Agriculture',
      description: 'Centre de formation aux techniques agricoles modernes',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign5',
      goal: 2500000,
      raised: 850000,
      donors: 67,
      daysLeft: 28,
      status: 'active',
    },
    {
      id: '6',
      title: 'Bibliothèque mobile',
      category: 'Éducation',
      description: 'Créer une bibliothèque mobile pour les zones isolées',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Campaign6',
      goal: 1500000,
      raised: 1420000,
      donors: 134,
      daysLeft: 7,
      status: 'active',
    },
  ]

  const categories = [
    { value: '', label: 'Toutes les catégories' },
    { value: 'education', label: 'Éducation' },
    { value: 'sante', label: 'Santé' },
    { value: 'eau', label: 'Eau & Assainissement' },
    { value: 'entrepreneuriat', label: 'Entrepreneuriat' },
    { value: 'agriculture', label: 'Agriculture' },
  ]

  const sortOptions = [
    { value: 'featured', label: 'Mis en avant' },
    { value: 'trending', label: 'Tendance' },
    { value: 'ending', label: 'Se terminant bientôt' },
    { value: 'newest', label: 'Plus récent' },
    { value: 'most-funded', label: 'Plus financé' },
  ]

  // Filter and sort campaigns
  const filteredCampaigns = useMemo(() => {
    let campaigns = mockCampaigns.filter((campaign) => {
      const matchesSearch = campaign.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
      const matchesCategory =
        !categoryFilter ||
        campaign.category.toLowerCase().includes(categoryFilter)

      return matchesSearch && matchesCategory
    })

    // Sort
    switch (sortBy) {
      case 'trending':
        return campaigns.sort((a, b) => b.donors - a.donors)
      case 'ending':
        return campaigns.sort((a, b) => a.daysLeft - b.daysLeft)
      case 'newest':
        return campaigns.sort(() => Math.random() - 0.5) // Simulate order
      case 'most-funded':
        return campaigns.sort((a, b) => b.raised - a.raised)
      case 'featured':
      default:
        return campaigns.sort((a) => (a.featured ? -1 : 1))
    }
  }, [searchTerm, categoryFilter, sortBy])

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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900">
      {/* Header */}
      <div className="bg-white dark:bg-navy-800 border-b border-slate-200 dark:border-navy-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white">
                Découvrez les campagnes
              </h1>
              <p className="text-navy-600 dark:text-navy-300 mt-2">
                {filteredCampaigns.length} campagne{filteredCampaigns.length !== 1 ? 's' : ''}{' '}
                trouvée{filteredCampaigns.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Button asChild size="lg">
              <Link to="/campaigns/create">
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Créer une campagne
              </Link>
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormInput
              placeholder="Rechercher une campagne..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              }
              iconPosition="left"
            />
            <Select
              options={categories}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
            <Select
              options={sortOptions}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filteredCampaigns.length === 0 ? (
          <div className="text-center py-20">
            <svg
              className="mx-auto h-12 w-12 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-navy-900 dark:text-white">
              Aucune campagne trouvée
            </h3>
            <p className="mt-2 text-navy-600 dark:text-navy-300">
              Essayez une autre recherche ou consultez toutes les campagnes.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign) => (
              <Link
                key={campaign.id}
                to={`/campaigns/${campaign.id}`}
                className="group"
              >
                <Card hoverable className="h-full overflow-hidden">
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden bg-slate-200 dark:bg-navy-700">
                    <img
                      src={campaign.image}
                      alt={campaign.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {campaign.featured && (
                      <div className="absolute top-3 right-3">
                        <Badge variant="warning" size="sm">
                          <svg
                            className="w-4 h-4 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Vedette
                        </Badge>
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <Badge
                        variant={
                          campaign.status === 'completed'
                            ? 'success'
                            : campaign.status === 'upcoming'
                              ? 'info'
                              : 'default'
                        }
                        size="sm"
                      >
                        {campaign.category}
                      </Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-2 line-clamp-2">
                      {campaign.title}
                    </h3>
                    <p className="text-sm text-navy-600 dark:text-navy-400 mb-4 line-clamp-2">
                      {campaign.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="w-full bg-slate-200 dark:bg-navy-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-gold-400 to-gold-500 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${calculateProgress(campaign.raised, campaign.goal)}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-slate-200 dark:border-navy-700">
                      <div>
                        <div className="text-sm font-medium text-navy-900 dark:text-white">
                          {formatCurrency(campaign.raised)}
                        </div>
                        <div className="text-xs text-navy-600 dark:text-navy-400">
                          sur {formatCurrency(campaign.goal)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-navy-900 dark:text-white">
                          {campaign.donors}
                        </div>
                        <div className="text-xs text-navy-600 dark:text-navy-400">
                          Donateurs
                        </div>
                      </div>
                    </div>

                    {/* Days Left */}
                    <div className="flex items-center justify-between">
                      {campaign.status === 'completed' ? (
                        <Badge variant="success" size="sm">
                          ✓ Campagne complétée
                        </Badge>
                      ) : (
                        <span className="text-sm font-medium text-navy-600 dark:text-navy-400">
                          {campaign.daysLeft === 0
                            ? 'Se termine aujourd\'hui'
                            : `${campaign.daysLeft} jour${campaign.daysLeft !== 1 ? 's' : ''} restant${campaign.daysLeft !== 1 ? 's' : ''}`}
                        </span>
                      )}
                      <svg
                        className="w-5 h-5 text-navy-400 group-hover:text-navy-600 dark:group-hover:text-gold-400 transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
