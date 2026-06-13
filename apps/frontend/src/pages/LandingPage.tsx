import { Link } from '@tanstack/react-router'
import logoUrl from '@/assets/logo.png'
import { Button } from '@/components/UIComponents'

export const LandingPage: React.FC = () => {
  const testimonials = [
    {
      name: 'Marie Diallo',
      role: 'Fondatrice, Education pour Tous',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marie',
      quote:
        'GIVVLY a transformé ma vision en réalité. La plateforme est simple, transparente et fiable.',
      rating: 5,
    },
    {
      name: 'Amadou Toure',
      role: 'Investisseur Social',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amadou',
      quote:
        'Je fais confiance à GIVVLY pour trouver des projets d\'impact réels. Excellent suivi.',
      rating: 5,
    },
    {
      name: 'Fatou Ba',
      role: 'Entrepreneur',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fatou',
      quote:
        'Le support client de GIVVLY est exceptionnel. Ils m\'ont aidée à surpasser mon objectif.',
      rating: 5,
    },
  ]

  const features = [
    {
      icon: '📱',
      title: 'Mobile Money',
      description:
        'Paiements sécurisés via Orange Money, MTN Mobile Money, Wave et autres opérateurs locaux.',
    },
    {
      icon: '🔒',
      title: 'Vérification KYC',
      description:
        'Processus de vérification d\'identité pour garantir la légitimité des campagnes.',
    },
    {
      icon: '⚡',
      title: 'IA Intégrée',
      description:
        'Génération automatique de descriptions de campagnes par intelligence artificielle.',
    },
    {
      icon: '🌍',
      title: 'International',
      description:
        'Acceptez les dons en FCFA et en devises internationales. Touchez une audience globale.',
    },
    {
      icon: '📊',
      title: 'Suivi en temps réel',
      description:
        'Tableaux de bord complets pour suivre vos campagnes, les dons et l\'impact.',
    },
    {
      icon: '🤝',
      title: 'Support dédié',
      description:
        'Une équipe disponible pour vous accompagner dans la réussite de vos campagnes.',
    },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-900 via-navy-800 to-navy-700 dark:from-navy-950 dark:via-navy-900 dark:to-navy-800">
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-gold-400 rounded-full mr-2 animate-pulse" />
                Nouveau : Paiement Mobile Money disponible
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                Donnez du pouvoir à vos{' '}
                <span className="text-gold-400">bonnes actions</span>
              </h1>

              <p className="text-lg text-navy-200 mb-8 max-w-xl mx-auto lg:mx-0">
                GIVVLY est la plateforme de crowdfunding qui connecte les porteurs
                de projets aux donateurs à travers l'Afrique et au-delà. Transparent,
                sécurisé, impactant.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button
                  asChild
                  className="bg-gold-500 hover:bg-gold-400 text-navy-900 font-semibold shadow-lg shadow-gold-500/25"
                >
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
                <Button
                  variant="ghost"
                  asChild
                  className="text-white border border-white/20 hover:bg-white/20 hover:text-white"
                >
                  <Link to="/campaigns">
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
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                    Découvrir
                  </Link>
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/10">
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-white">
                    500+
                  </div>
                  <div className="text-sm text-navy-300">Campagnes</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-white">
                    2M+
                  </div>
                  <div className="text-sm text-navy-300">FCFA collectés</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-white">
                    10K+
                  </div>
                  <div className="text-sm text-navy-300">Donateurs</div>
                </div>
              </div>
            </div>

            {/* Right Content - Hero Image/Illustration */}
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gold-500/20 rounded-3xl blur-3xl" />
                <div className="relative bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 shadow-2xl">
                  <img src={logoUrl} alt="GIVVLY" className="w-64 h-auto mx-auto" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="white"
              className="dark:fill-navy-800"
            />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
              Pourquoi choisir GIVVLY ?
            </h2>
            <p className="text-lg text-navy-600 dark:text-navy-300 max-w-2xl mx-auto">
              Une plateforme conçue pour l'Afrique, avec des fonctionnalités adaptées
              à vos besoins de financement participatif.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 bg-navy-50 dark:bg-navy-700/50 rounded-2xl hover:bg-white dark:hover:bg-navy-700 hover:shadow-soft-lg transition-all duration-300 border border-transparent hover:border-navy-100 dark:hover:border-navy-600"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-navy-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-navy-600 dark:text-navy-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-navy-50 dark:bg-navy-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mb-4">
              Histoires de succès
            </h2>
            <p className="text-lg text-navy-600 dark:text-navy-300 max-w-2xl mx-auto">
              Découvrez comment GIVVLY a aidé des milliers de personnes à réaliser
              leurs rêves et à créer un impact positif.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white dark:bg-navy-800 rounded-xl shadow-soft p-6 border border-slate-200 dark:border-navy-700"
              >
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="h-12 w-12 rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-navy-900 dark:text-white">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-navy-600 dark:text-navy-400">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
                <div className="flex mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <svg
                      key={i}
                      className="w-5 h-5 text-gold-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-navy-700 dark:text-navy-200 italic">
                  "{testimonial.quote}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-navy-900 dark:bg-navy-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Prêt à faire la différence ?
          </h2>
          <p className="text-lg text-navy-300 mb-8">
            Rejoignez des milliers de porteurs de projets et donateurs qui changent
            des vies chaque jour grâce à GIVVLY.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-gold-500 hover:bg-gold-400 text-navy-900 font-semibold shadow-lg shadow-gold-500/25"
            >
              <Link to="/campaigns/create">Lancer ma campagne</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="lg"
              className="text-white border border-white/20 hover:bg-white/20"
            >
              <Link to="/auth/register">Créer un compte</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
