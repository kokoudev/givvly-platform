export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              À propos de GIVVLY
            </h1>
            <p className="text-gray-600 mb-6 max-w-xl">
              GIVVLY est une plateforme de financement participatif dédiée à soutenir
              les entrepreneurs, associations et projets africains grâce à des solutions
              technologiques innovantes et adaptées au contexte local.
            </p>
          </div>
        </div>
      </header>

      <main className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Notre mission
              </h2>
              <p className="text-gray-700 mb-6">
                Permettre à chacun de participer au développement de l'Afrique en
                soutenant des projets à fort impact social, économique et environnemental.
              </p>

              <h2 className="text-2xl font-semibold text-gray-900 mb-4 mt-8">
                Nos valeurs
              </h2>
              <ul className="space-y-4 text-gray-700 space-y-4">
                <li className="flex items-start">
                  <span className="flex-shrink-0 mr-3 text-blue-600">●</span>
                  <span>Inclusion financière : Nous croyons en l'accès équitable aux services financiers pour tous.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 mr-3 text-blue-600">●</span>
                  <span>Transparence : Toutes les transactions sont visibles et traçables.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 mr-3 text-blue-600">●</span>
                  <span>Innovation : Nous utilisons les technologies les plus récentes pour résoudre les défis locaux.</span>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 mr-3 text-blue-600">●</span>
                  <span>Impact : Nous mesurons l'effet réel de chaque projet soutenu.</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Statistiques d'impact
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="text-center">
                  <p className="text-4xl font-bold text-blue-600">12,500+</p>
                  <p className="text-gray-600">Campagnes réussies</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold text-green-600">85M+</p>
                  <p className="text-gray-600">FCFA levés</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold text-purple-600">450K+</p>
                  <p className="text-gray-600">Donateurs actifs</p>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold text-orange-600">23</p>
                  <p className="text-gray-600">Pays couverts</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between">
            <span className="text-gray-400">© 2026 GIVVLY. Tous droits réservés.</span>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Conditions d'utilisation
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                Politique de confidentialité
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
