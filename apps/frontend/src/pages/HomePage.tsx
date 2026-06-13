import { Link } from '@tanstack/react-router'
import logoUrl from '@/assets/logo.png'

const stats = [
  { value: '500+', label: 'Campagnes actives' },
  { value: '2M+', label: 'FCFA collectés' },
  { value: '10K+', label: 'Donateurs' },
  { value: '98%', label: 'Satisfaction' },
]

const features = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 8.25h3m-3 3h3m-6.75-6h.75m-.75 3h.75m-.75 3h.75M6.75 21h10.5" />
      </svg>
    ),
    title: 'Mobile Money',
    desc: 'Orange Money, MTN MoMo, Wave, Moov — paiements instantanés.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    title: 'Vérification KYC',
    desc: 'Identités vérifiées, campagnes certifiées. Confiance garantie.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    ),
    title: 'IA Intégrée',
    desc: 'Génération automatique de descriptions percutantes.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
    title: 'International',
    desc: 'FCFA, EUR, USD — touchez des donateurs dans le monde entier.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    title: 'Tableau de bord',
    desc: 'Suivi en temps réel : dons, statistiques, impact.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
      </svg>
    ),
    title: 'Support dédié',
    desc: 'Une équipe disponible 7j/7 pour vous accompagner.',
  },
]

const testimonials = [
  {
    quote: 'GIVVLY a transformé ma vision en réalité. La plateforme est simple, transparente et fiable.',
    name: 'Marie Diallo',
    role: 'Fondatrice, Éducation pour Tous',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marie&backgroundColor=b6e3f4',
    raised: '4.2M FCFA',
  },
  {
    quote: 'Je fais confiance à GIVVLY pour trouver des projets d\'impact réels. Excellent suivi.',
    name: 'Amadou Touré',
    role: 'Investisseur social, Dakar',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amadou&backgroundColor=ffdfbf',
    raised: '12 projets',
  },
  {
    quote: 'Le support de GIVVLY est exceptionnel. Ils m\'ont aidée à surpasser mon objectif de 200%.',
    name: 'Fatou Ba',
    role: 'Entrepreneur, Abidjan',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fatou&backgroundColor=c0aede',
    raised: '8.7M FCFA',
  },
]

const categories = [
  { label: 'Éducation', emoji: '📚', count: 142 },
  { label: 'Santé', emoji: '❤️', count: 89 },
  { label: 'Agriculture', emoji: '🌱', count: 67 },
  { label: 'Tech', emoji: '💻', count: 54 },
  { label: 'Culture', emoji: '🎨', count: 48 },
  { label: 'Urgences', emoji: '🆘', count: 31 },
]

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ══════════ HERO ══════════ */}
      <section className="relative overflow-hidden bg-[#0a0a0f] min-h-[85vh] flex items-center">
        {/* Subtle gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-transparent to-teal-950/20" />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-6">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
                </span>
                Nouveau · Mobile Money disponible partout
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6">
                Donnez du pouvoir<br />
                à vos{' '}
                <span className="bg-gradient-to-r from-violet-400 to-teal-400 bg-clip-text text-transparent">
                  bonnes actions
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-400 mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                GIVVLY connecte porteurs de projets et donateurs à travers l'Afrique et le monde. Transparent, sécurisé, impactant.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  to="/campaigns/create"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-teal-500 hover:from-violet-500 hover:to-teal-400 text-white font-medium rounded-lg transition-all duration-200 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Lancer ma campagne
                </Link>
                <Link
                  to="/campaigns"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-medium rounded-lg border border-white/10 transition-all duration-200 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Découvrir
                </Link>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/5">
                {stats.map((s) => (
                  <div key={s.label} className="text-center lg:text-left">
                    <div className="text-xl sm:text-2xl font-bold text-white">{s.value}</div>
                    <div className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right – logo display */}
            <div className="hidden lg:flex justify-center items-center">
              <div className="relative">
                <div className="relative glass rounded-2xl p-8">
                  <img src={logoUrl} alt="GIVVLY" className="w-48 h-auto mx-auto" />
                  <div className="mt-6 space-y-2">
                    {[
                      { label: '✅ Campagnes vérifiées KYC', color: 'text-teal-400' },
                      { label: '⚡ Paiement instantané', color: 'text-violet-400' },
                      { label: '🌍 Support 50+ pays', color: 'text-slate-300' },
                    ].map((item) => (
                      <div key={item.label} className={`flex items-center gap-2 text-xs font-medium ${item.color}`}>
                        {item.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ CATEGORIES ══════════ */}
      <section className="py-16 bg-[#0a0a0f] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                to="/campaigns"
                className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-white/10 transition-all duration-200 group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{cat.emoji}</span>
                <span className="text-xs font-medium text-slate-300">{cat.label}</span>
                <span className="text-[10px] text-slate-600">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ FEATURES ══════════ */}
      <section className="py-20 bg-[#0a0a0f]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-3">
              Pourquoi GIVVLY ?
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Conçu pour l'Afrique,<br className="hidden sm:block" /> ouvert au monde
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl mx-auto">
              Des fonctionnalités pensées pour les réalités africaines, avec la robustesse d'une plateforme internationale.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="group relative p-5 bg-white/[0.02] rounded-xl border border-white/5 hover:border-white/10 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 text-violet-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  {f.icon}
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="py-20 bg-[#0a0a0f] border-t border-white/5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-400 mb-3">Simple & Rapide</p>
            <h2 className="text-3xl font-bold text-white mb-4">Lancez en 3 étapes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '01', title: 'Créez votre campagne', desc: 'Remplissez un formulaire simple. Notre IA vous aide à rédiger une description percutante.', icon: '✏️' },
              { num: '02', title: 'Partagez partout', desc: 'Diffusez sur vos réseaux. Acceptez les dons en Mobile Money ou par carte internationale.', icon: '📤' },
              { num: '03', title: 'Retirez vos fonds', desc: 'Une fois votre objectif atteint, retirez directement sur votre compte Mobile Money.', icon: '💸' },
            ].map((step) => (
              <div key={step.num} className="relative text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-white/[0.03] text-2xl mb-4 border border-white/10">
                  {step.icon}
                </div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-[10px] font-bold text-slate-500">
                  {step.num}
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ TESTIMONIALS ══════════ */}
      <section className="py-20 bg-[#0a0a0f] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-3">Témoignages</p>
            <h2 className="text-3xl font-bold text-white mb-4">Ils ont changé des vies</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="bg-white/[0.02] rounded-xl p-5 border border-white/5"
              >
                <div className="flex mb-3">
                  {[1,2,3,4,5].map((s) => (
                    <svg key={s} className="w-3 h-3 text-violet-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-slate-300 text-xs leading-relaxed mb-4 italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                  <img src={t.avatar} alt={t.name} className="w-8 h-8 rounded-full bg-white/5" />
                  <div>
                    <div className="text-xs font-medium text-white">{t.name}</div>
                    <div className="text-[10px] text-slate-500">{t.role}</div>
                  </div>
                  <div className="ml-auto">
                    <span className="text-[10px] font-medium text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-full">
                      {t.raised}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ CTA ══════════ */}
      <section className="relative py-20 bg-[#0a0a0f] border-t border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-950/20 via-transparent to-teal-950/20" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-5">
            ✨ Rejoignez 10 000+ donateurs
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Prêt à faire la différence ?
          </h2>
          <p className="text-sm text-slate-400 mb-8 max-w-2xl mx-auto">
            Lancez votre campagne aujourd'hui et connectez-vous à une communauté qui croit au pouvoir du collectif.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/campaigns/create"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-teal-500 hover:from-violet-500 hover:to-teal-400 text-white font-medium rounded-lg transition-all duration-200 text-sm"
            >
              Lancer ma campagne →
            </Link>
            <Link
              to="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white font-medium rounded-lg border border-white/10 transition-all duration-200 text-sm"
            >
              Créer un compte gratuit
            </Link>
          </div>
          <p className="mt-5 text-[10px] text-slate-600">
            Gratuit · Sans engagement · Campagne en ligne en 5 minutes
          </p>
        </div>
      </section>

    </div>
  )
}
