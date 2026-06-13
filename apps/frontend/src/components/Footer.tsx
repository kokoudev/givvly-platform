import { Link } from '@tanstack/react-router'
import logoUrl from '@/assets/logo.png'

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-950 text-white">
      {/* Top wave decoration */}
      <div className="relative h-16 overflow-hidden">
        <svg viewBox="0 0 1440 64" fill="none" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          <path d="M0 64V32C240 64 480 0 720 32C960 64 1200 0 1440 32V64H0Z" fill="rgb(7 17 31)" />
        </svg>
        <div className="absolute inset-0 bg-slate-50" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 40%, 0 40%)' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="lg:col-span-1 space-y-5">
            <div className="flex items-center gap-3">
              <img src={logoUrl} alt="Givvly" className="h-12 w-auto" />
              <div>
                <div className="text-lg font-black text-white">Givvly</div>
                <div className="text-[10px] text-slate-400 tracking-widest uppercase font-medium">Crowdfunding</div>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              La plateforme de crowdfunding solidaire pour l'Afrique et au-delà.
              Donner. Soutenir. Changer des vies.
            </p>
            <div className="flex items-center gap-3">
              {/* Twitter */}
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-violet-600 border border-white/10 flex items-center justify-center transition-all duration-200 group">
                <svg className="h-4 w-4 text-slate-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                </svg>
              </a>
              {/* Instagram */}
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-gradient-to-br hover:from-pink-500 hover:to-orange-400 border border-white/10 flex items-center justify-center transition-all duration-200 group">
                <svg className="h-4 w-4 text-slate-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              {/* Facebook */}
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-blue-600 border border-white/10 flex items-center justify-center transition-all duration-200 group">
                <svg className="h-4 w-4 text-slate-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              {/* WhatsApp */}
              <a href="#" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-emerald-600 border border-white/10 flex items-center justify-center transition-all duration-200 group">
                <svg className="h-4 w-4 text-slate-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-300 mb-5">Plateforme</h4>
            <ul className="space-y-3">
              {[
                { to: '/campaigns', label: 'Découvrir des campagnes' },
                { to: '/campaigns/create', label: 'Créer une campagne' },
                { to: '/auth/login', label: 'Espace membre' },
                { to: '/dashboard', label: 'Mon tableau de bord' },
                { to: '/fees', label: 'Nos frais' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-slate-400 hover:text-white transition-colors text-sm hover:pl-1 duration-200 inline-block">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-300 mb-5">Support</h4>
            <ul className="space-y-3">
              {[
                { label: 'Centre d\'aide' },
                { label: 'Conditions d\'utilisation' },
                { label: 'Politique de confidentialité' },
                { label: 'Conformité & KYC' },
              ].map((item) => (
                <li key={item.label}>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors text-sm hover:pl-1 duration-200 inline-block">
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-white transition-colors text-sm hover:pl-1 duration-200 inline-block">
                  Contactez-nous
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-300 mb-5">Restez informé</h4>
            <p className="text-slate-400 text-sm mb-4 leading-relaxed">
              Recevez les projets à fort impact et nos actualités directement dans votre boîte mail.
            </p>
            <form className="flex flex-col gap-2.5">
              <input
                type="email"
                placeholder="votre@email.com"
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 transition-all"
              />
              <button type="submit" className="btn-brand py-3 justify-center">
                S'inscrire à la newsletter
              </button>
            </form>
            <div className="flex items-center gap-2 mt-4">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-xs text-slate-500">Pas de spam. Désabonnement facile.</span>
            </div>
          </div>
        </div>

        {/* Payment methods */}
        <div className="mt-12 pt-8 border-t border-white/5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4 text-center">Méthodes de paiement acceptées</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Orange Money', 'MTN MoMo', 'Wave', 'Moov', 'Visa', 'Mastercard'].map((m) => (
              <span key={m} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-slate-400">
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-white/5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 text-sm">
              © 2026 <span className="text-white font-semibold">Givvly</span>. Tous droits réservés. Donner. Soutenir. Changer des vies.
            </p>
            <div className="flex items-center gap-6">
              {['Mentions légales', 'Cookies', 'Accessibilité'].map((item) => (
                <a key={item} href="#" className="text-slate-500 hover:text-white transition-colors text-xs">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
