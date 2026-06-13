import { Link } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import logoUrl from '@/assets/logo.png'

/* ── Animated counter hook ── */
function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    const step = Math.ceil(target / (duration / 16))
    const timer = setInterval(() => {
      setCount((c) => { const next = c + step; if (next >= target) { clearInterval(timer); return target } return next })
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration, start])
  return count
}

/* ── Intersection observer hook ── */
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } }, { threshold })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, inView }
}

/* ── Data ── */
const features = [
  { icon: '📱', color: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', title: 'Mobile Money', desc: 'Orange Money, MTN, Wave, Moov — paiements instantanés sans frais cachés.' },
  { icon: '🔐', color: 'from-blue-500 to-indigo-600',  bg: 'bg-blue-50',   title: 'KYC Sécurisé',  desc: 'Identités vérifiées, campagnes certifiées. Votre confiance, notre priorité.' },
  { icon: '🤖', color: 'from-pink-500 to-rose-600',    bg: 'bg-pink-50',   title: 'IA Intégrée',   desc: 'Génération automatique de descriptions percutantes pour votre campagne.' },
  { icon: '🌍', color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50',title: 'International', desc: 'FCFA, EUR, USD — touchez des donateurs partout dans le monde.' },
  { icon: '📊', color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50',  title: 'Dashboard', desc: 'Suivi en temps réel : dons, objectifs, impact. Transparence totale.' },
  { icon: '💬', color: 'from-cyan-500 to-blue-600',    bg: 'bg-cyan-50',   title: 'Support 7j/7',  desc: 'Une équipe humaine disponible pour vous accompagner à chaque étape.' },
]

const steps = [
  { num: '01', emoji: '✏️', title: 'Créez votre campagne', desc: 'Remplissez notre formulaire intelligent. Notre IA vous aide à rédiger une description qui convainc.', time: '5 min' },
  { num: '02', emoji: '🚀', title: 'Partagez partout', desc: 'Diffusez sur WhatsApp, Facebook, Instagram. Acceptez les dons via Mobile Money ou carte internationale.', time: 'Instantané' },
  { num: '03', emoji: '💸', title: 'Retirez vos fonds', desc: 'Votre objectif est atteint ? Retirez directement sur votre compte Mobile Money en 24h.', time: '24h' },
]

const testimonials = [
  { quote: 'GIVVLY a transformé ma vision en réalité. La plateforme est simple, transparente et fiable. J\'ai levé 4,2M FCFA en 3 semaines !', name: 'Marie Diallo', role: 'Fondatrice — Éducation Pour Tous', raised: '4.2M FCFA', seed: 'Marie', bg: 'from-violet-400 to-purple-500' },
  { quote: 'Je fais confiance à GIVVLY pour trouver des projets à impact. Le suivi en temps réel est exceptionnel.', name: 'Amadou Touré', role: 'Investisseur social — Dakar', raised: '12 projets financés', seed: 'Amadou', bg: 'from-blue-400 to-indigo-500' },
  { quote: 'Avec le support de GIVVLY j\'ai surpassé mon objectif de 200%. L\'équipe m\'a accompagnée du début à la fin.', name: 'Fatou Ba', role: 'Entrepreneur — Abidjan', raised: '8.7M FCFA', seed: 'Fatou', bg: 'from-pink-400 to-rose-500' },
]

const categories = [
  { label: 'Éducation', emoji: '📚', count: 142, color: 'from-violet-500 to-purple-500' },
  { label: 'Santé', emoji: '❤️', count: 89, color: 'from-pink-500 to-rose-500' },
  { label: 'Agriculture', emoji: '🌱', count: 67, color: 'from-emerald-500 to-teal-500' },
  { label: 'Tech', emoji: '💻', count: 54, color: 'from-blue-500 to-indigo-500' },
  { label: 'Culture', emoji: '🎨', count: 48, color: 'from-amber-500 to-orange-500' },
  { label: 'Urgences', emoji: '🆘', count: 31, color: 'from-red-500 to-rose-500' },
]

/* ── Stat counter component ── */
function StatCard({ value, label, suffix = '', start }: { value: number; label: string; suffix?: string; start: boolean }) {
  const count = useCounter(value, 1800, start)
  return (
    <div className="text-center">
      <div className="text-3xl lg:text-4xl font-black text-white mb-1">
        {count.toLocaleString('fr-FR')}{suffix}
      </div>
      <div className="text-sm text-white/70 font-medium">{label}</div>
    </div>
  )
}

/* ── Campaign card mock ── */
function CampaignCard({ title, category, raised, goal, pct, emoji }: any) {
  return (
    <div className="card-givvly overflow-hidden group flex-shrink-0 w-72 sm:w-auto">
      <div className="relative h-40 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-30 group-hover:scale-110 transition-transform duration-500">
          {emoji}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-xs font-bold text-slate-700">
          {category}
        </span>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-500 text-xs font-bold text-white">
          ✓ Vérifié
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-bold text-slate-800 mb-3 line-clamp-2">{title}</h3>
        <div className="progress-bar mb-2">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between items-center text-xs text-slate-500">
          <span className="font-bold text-slate-700">{raised}</span>
          <span>{pct}% de {goal}</span>
        </div>
        <Link to="/campaigns" className="mt-4 w-full btn-brand text-xs py-2.5 justify-center">
          Soutenir ce projet →
        </Link>
      </div>
    </div>
  )
}

const mockCampaigns = [
  { title: 'École numérique pour 500 enfants au Sénégal', category: 'Éducation', raised: '2.1M FCFA', goal: '3M FCFA', pct: 70, emoji: '📚' },
  { title: 'Clinique mobile pour zones rurales de Côte d\'Ivoire', category: 'Santé', raised: '4.5M FCFA', goal: '6M FCFA', pct: 75, emoji: '🏥' },
  { title: 'Plateforme agritech pour petits agriculteurs', category: 'Agriculture', raised: '1.8M FCFA', goal: '2.5M FCFA', pct: 72, emoji: '🌾' },
]

export const HomePage: React.FC = () => {
  const { ref: statsRef, inView: statsInView } = useInView()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ════════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-hero-gradient min-h-[92vh] flex items-center">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-dot-pattern opacity-60" />
        <div className="absolute -top-24 -right-24 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-violet-200/40 to-blue-200/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-pink-200/30 to-violet-200/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-violet-100/20 to-blue-100/20 blur-3xl" />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Left — Text content */}
            <div className={`text-center lg:text-left transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>

              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-brand text-sm font-semibold mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-600" />
                </span>
                <span className="text-violet-700">Nouveau · Mobile Money disponible partout</span>
              </div>

              {/* Headline */}
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-slate-900 leading-[1.05] tracking-tight mb-6">
                Donnez du pouvoir<br />
                à vos{' '}
                <span className="text-brand">bonnes&nbsp;actions</span>
              </h1>

              {/* Tagline */}
              <p className="text-lg sm:text-xl text-slate-500 mb-3 font-semibold">
                Donner. Soutenir. Changer des vies.
              </p>
              <p className="text-base text-slate-500 mb-10 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                GIVVLY connecte porteurs de projets et donateurs à travers l'Afrique et le monde. Transparent, sécurisé, impactant.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-12">
                <Link to="/campaigns/create" className="btn-brand text-base px-8 py-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Lancer ma campagne
                </Link>
                <Link to="/campaigns" className="btn-outline text-base px-8 py-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Explorer les projets
                </Link>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center gap-4 justify-center lg:justify-start">
                {['🔒 100% Sécurisé', '✅ KYC Certifié', '⚡ Paiement instantané', '🌍 50+ pays'].map((b) => (
                  <span key={b} className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    {b}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — Logo card */}
            <div className={`hidden lg:flex justify-center items-center transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="relative">
                {/* Glow ring */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-violet-400/30 to-blue-400/30 blur-2xl scale-110 animate-glow-pulse" />

                {/* Main card */}
                <div className="relative glass rounded-3xl p-10 shadow-brand-lg border border-white/80">
                  <img src={logoUrl} alt="Givvly" className="w-52 h-auto mx-auto animate-float" />

                  {/* Feature badges around logo */}
                  <div className="mt-8 grid grid-cols-1 gap-2.5">
                    {[
                      { icon: '✅', text: 'Campagnes vérifiées KYC', color: 'text-emerald-600 bg-emerald-50' },
                      { icon: '⚡', text: 'Paiement Mobile Money instantané', color: 'text-violet-600 bg-violet-50' },
                      { icon: '🌍', text: 'Disponible dans 50+ pays', color: 'text-blue-600 bg-blue-50' },
                      { icon: '🤖', text: 'Descriptions générées par IA', color: 'text-pink-600 bg-pink-50' },
                    ].map((item, i) => (
                      <div key={i} className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl ${item.color} text-sm font-semibold`}>
                        <span>{item.icon}</span>
                        <span>{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating stats pills */}
                <div className="absolute -top-4 -right-6 glass rounded-xl px-4 py-2.5 shadow-soft animate-float" style={{ animationDelay: '0.5s' }}>
                  <div className="text-lg font-black text-brand">500+</div>
                  <div className="text-xs text-slate-500 font-medium">Campagnes actives</div>
                </div>
                <div className="absolute -bottom-4 -left-6 glass rounded-xl px-4 py-2.5 shadow-soft animate-float" style={{ animationDelay: '1s' }}>
                  <div className="text-lg font-black text-emerald-600">10K+</div>
                  <div className="text-xs text-slate-500 font-medium">Donateurs</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-400 animate-bounce-soft">
          <span className="text-xs font-medium tracking-widest uppercase">Défiler</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════
          STATS COUNTER SECTION
      ════════════════════════════════════════ */}
      <section ref={statsRef} className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-brand-gradient" />
        <div className="absolute inset-0 bg-dot-pattern opacity-20" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            <StatCard value={500}  suffix="+"  label="Campagnes actives"  start={statsInView} />
            <StatCard value={2}    suffix="M+" label="FCFA collectés"     start={statsInView} />
            <StatCard value={10000} suffix="+" label="Donateurs engagés"  start={statsInView} />
            <StatCard value={98}   suffix="%"  label="Taux de satisfaction" start={statsInView} />
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CATEGORIES
      ════════════════════════════════════════ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="section-tag">Explorez par catégorie</div>
            <h2 className="text-3xl font-black text-slate-900">Trouvez le projet qui vous touche</h2>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {categories.map((cat) => (
              <Link key={cat.label} to="/campaigns"
                className="group flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-slate-50 hover:bg-brand-soft border border-slate-100 hover:border-violet-200 transition-all duration-200 hover:-translate-y-1 hover:shadow-soft"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                  {cat.emoji}
                </div>
                <span className="text-xs font-bold text-slate-700 group-hover:text-violet-700">{cat.label}</span>
                <span className="text-[10px] font-semibold text-slate-400 bg-slate-200 group-hover:bg-violet-100 px-2 py-0.5 rounded-full">
                  {cat.count} projets
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CAMPAIGN SHOWCASE
      ════════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
            <div>
              <div className="section-tag">Projets en vedette</div>
              <h2 className="text-3xl font-black text-slate-900">Campagnes qui changent des vies</h2>
            </div>
            <Link to="/campaigns" className="btn-outline text-sm whitespace-nowrap">
              Voir toutes les campagnes →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockCampaigns.map((c, i) => (
              <div key={i} className={`animate-fade-in-up`} style={{ animationDelay: `${i * 100}ms` }}>
                <CampaignCard {...c} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FEATURES
      ════════════════════════════════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="section-tag">Pourquoi GIVVLY ?</div>
            <h2 className="text-4xl font-black text-slate-900 mb-4">
              Conçu pour l'Afrique,<br />
              <span className="text-brand">ouvert au monde</span>
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg">
              Des fonctionnalités pensées pour les réalités africaines, avec la robustesse d'une plateforme internationale.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i}
                className="group p-7 rounded-2xl bg-slate-50 hover:bg-white border border-slate-100 hover:border-violet-100 hover:shadow-card transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-5 shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════════════ */}
      <section className="py-24 bg-brand-soft relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-50" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="section-tag">Simple & Rapide</div>
            <h2 className="text-4xl font-black text-slate-900 mb-4">
              Lancez en <span className="text-brand">3 étapes</span>
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              De l'idée au financement en quelques minutes. Aussi simple que d'envoyer un message.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-14 left-[calc(33%+2rem)] right-[calc(33%+2rem)] h-0.5 bg-gradient-to-r from-violet-300 via-blue-300 to-emerald-300" />

            {steps.map((step, i) => (
              <div key={i} className="relative text-center group">
                {/* Step number */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] font-black text-violet-300 tracking-widest uppercase">{step.num}</div>

                <div className="w-24 h-24 rounded-3xl bg-white shadow-card group-hover:shadow-brand mx-auto mb-5 mt-4 flex items-center justify-center text-4xl group-hover:scale-110 transition-all duration-300 border border-slate-100 group-hover:border-violet-200">
                  {step.emoji}
                </div>
                <div className="inline-block px-3 py-1 rounded-full bg-white text-xs font-bold text-violet-700 border border-violet-200 mb-3">
                  ⏱ {step.time}
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-14">
            <Link to="/campaigns/create" className="btn-brand text-base px-10 py-4">
              Commencer maintenant — c'est gratuit
            </Link>
            <p className="mt-3 text-xs text-slate-400">Sans engagement · Campagne en ligne en 5 minutes</p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          TESTIMONIALS
      ════════════════════════════════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="section-tag">Témoignages</div>
            <h2 className="text-4xl font-black text-slate-900 mb-4">
              Ils ont <span className="text-brand">changé des vies</span>
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              Des milliers de porteurs de projets et donateurs font confiance à GIVVLY.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="card-givvly p-8 relative overflow-hidden group">
                {/* Gradient accent top */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${t.bg}`} />

                {/* Stars */}
                <div className="flex gap-1 mb-5">
                  {[1,2,3,4,5].map((s) => (
                    <svg key={s} className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>

                <blockquote className="text-slate-600 text-sm leading-relaxed mb-6 italic">
                  "{t.quote}"
                </blockquote>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${t.seed}&backgroundColor=b6e3f4`}
                    alt={t.name}
                    className="w-11 h-11 rounded-full bg-slate-100 border-2 border-white shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-slate-900">{t.name}</div>
                    <div className="text-xs text-slate-500 truncate">{t.role}</div>
                  </div>
                  <div>
                    <span className={`text-xs font-bold text-white bg-gradient-to-r ${t.bg} px-3 py-1.5 rounded-full whitespace-nowrap shadow-sm`}>
                      {t.raised}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CTA FINAL
      ════════════════════════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-brand-gradient" />
        <div className="absolute inset-0 bg-dot-pattern opacity-15" />

        {/* Decorative orbs */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />

        {/* Logo watermark */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-10 hidden lg:block">
          <img src={logoUrl} alt="" className="w-64 h-auto animate-float-slow" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 border border-white/20 text-white text-sm font-semibold mb-6">
            ✨ Rejoignez 10 000+ donateurs et créateurs
          </div>

          <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 leading-tight">
            Prêt à faire<br />la différence ?
          </h2>

          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            Lancez votre campagne aujourd'hui et connectez-vous à une communauté qui croit au pouvoir du collectif.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/campaigns/create"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-violet-700 bg-white hover:bg-slate-50 transition-all duration-200 shadow-xl text-base hover:-translate-y-1 hover:shadow-2xl"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Lancer ma campagne →
            </Link>
            <Link to="/auth/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white bg-white/15 hover:bg-white/25 border-2 border-white/30 hover:border-white/50 transition-all duration-200 text-base hover:-translate-y-1"
            >
              Créer un compte gratuit
            </Link>
          </div>

          <p className="mt-6 text-xs text-white/50">
            Gratuit · Sans engagement · En ligne en 5 minutes
          </p>
        </div>
      </section>

    </div>
  )
}
