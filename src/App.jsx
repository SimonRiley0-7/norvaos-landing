import { useState, useCallback, useEffect } from 'react'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { ProblemSection } from './components/ProblemSection'
import { ContextAwareSection } from './components/ContextAwareSection'
import { CapabilityStrip } from './components/CapabilityStrip'
import { IntentToActionSection } from './components/IntentToActionSection'
import { WorkflowsSection } from './components/WorkflowsSection'
import { PrivacySection } from './components/PrivacySection'
import { AudienceSection } from './components/AudienceSection'
import { FAQSection } from './components/FAQSection'
import { DownloadSection } from './components/DownloadSection'
import { Footer } from './components/Footer'
import { DemoModal } from './components/DemoModal'
import { Dashboard } from './components/Dashboard'
import { LegalContactModals } from './components/LegalContactModals'
import { TeamPage } from './components/TeamPage'
import { DownloadAuthModal } from './components/DownloadAuthModal'
import { supabase } from './lib/supabaseClient'
import { getLatestDownloadUrls } from './lib/latestRelease'

export default function App() {
  // Render private admin dashboard at /dashboard route
  if (window.location.pathname === '/dashboard') {
    return <Dashboard />
  }

  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname
    }
    return '/'
  })

  const [showDemoModal, setShowDemoModal] = useState(false)
  const [downloadAuthModal, setDownloadAuthModal] = useState({ open: false, platform: 'mac' })
  const [activeModal, setActiveModal] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname
      if (p === '/privacy') return 'privacy'
      if (p === '/terms') return 'terms'
      if (p === '/contact') return 'contact'
    }
    return null
  })

  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname
      setCurrentPath(p)
      if (p === '/privacy') setActiveModal('privacy')
      else if (p === '/terms') setActiveModal('terms')
      else if (p === '/contact') setActiveModal('contact')
      else setActiveModal(null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const handleNavigate = useCallback((path) => {
    window.history.pushState(null, '', path)
    setCurrentPath(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleOpenModal = useCallback((modalType) => {
    setActiveModal(modalType)
    window.history.pushState(null, '', `/${modalType}`)
  }, [])

  const handleCloseModal = useCallback(() => {
    setActiveModal(null)
    window.history.pushState(null, '', '/')
  }, [])

  const triggerActualDownload = useCallback(async (platform = 'mac', user = null, providerOverride = null) => {
    const isWin = String(platform).toLowerCase().includes('win')
    let targetUrl = isWin
      ? 'https://github.com/SimonRiley0-7/landingpage-install/releases/download/v1.0.63/NORVA-Setup-1.0.63.exe'
      : 'https://github.com/SimonRiley0-7/landingpage-install/releases/download/v1.0.63/NORVA-1.0.63-arm64.dmg'

    try {
      const urls = await getLatestDownloadUrls()
      if (urls) {
        targetUrl = isWin ? (urls.win || targetUrl) : (urls.mac || targetUrl)
      }
    } catch (_) {}

    try {
      fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: isWin ? 'windows' : 'mac',
          email: user?.email || null,
          name: user?.user_metadata?.full_name || user?.user_metadata?.name || null,
          auth_provider: providerOverride || user?.app_metadata?.provider || 'email',
        }),
      }).catch(() => {})
    } catch (_) {}

    const link = document.createElement('a')
    link.href = targetUrl
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [])

  // Auto-complete download when returning from Google OAuth
  useEffect(() => {
    if (!supabase) return
    const checkPending = async (session) => {
      const pending = sessionStorage.getItem('norva_pending_download')
      if (pending && session?.user) {
        sessionStorage.removeItem('norva_pending_download')
        setDownloadAuthModal({ open: false, platform: pending })
        await triggerActualDownload(pending, session.user, 'google')
      }
    }
    supabase.auth.getSession().then(({ data }) => checkPending(data?.session)).catch(() => {})
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      checkPending(session)
    })
    return () => sub?.subscription?.unsubscribe?.()
  }, [triggerActualDownload])

  const handleDownload = useCallback(async (platform = 'mac') => {
    const normalized = String(platform).toLowerCase().includes('win') ? 'windows' : 'mac'
    if (supabase) {
      try {
        const { data } = await supabase.auth.getSession()
        if (data?.session?.user) {
          await triggerActualDownload(normalized, data.session.user)
          return
        }
      } catch (_) {}
      setDownloadAuthModal({ open: true, platform: normalized })
      return
    }
    await triggerActualDownload(normalized)
  }, [triggerActualDownload])

  // Dedicated Team Page route
  if (currentPath === '/team') {
    return (
      <TeamPage
        onBack={() => handleNavigate('/')}
        onContactClick={() => handleOpenModal('contact')}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#17171C] antialiased selection:bg-[#7B5CF0]/20 selection:text-[#17171C]">
      {/* 1. Refined Sticky Navigation */}
      <Navbar onDownloadClick={handleDownload} onNavigate={handleNavigate} />

      <main>
        {/* Section 1: Hero — Introduce NORVA */}
        <HeroSection
          onWatchDemo={() => setShowDemoModal(true)}
          onDownloadClick={handleDownload}
        />

        {/* Section 2: The Problem — Why NORVA Exists */}
        <ProblemSection />

        {/* Section 3: Product Introduction — What Is NORVA? */}
        <ContextAwareSection />

        {/* Section 4: Core Capabilities — What NORVA Can Do (3 Liquid Glass Bento) */}
        <CapabilityStrip />

        {/* Section 5: How NORVA Works — Deterministic Execution Pipeline */}
        <IntentToActionSection />

        {/* Section 6: Everyday Workflows — Real-World Applications */}
        <WorkflowsSection />

        {/* Section 7: Local-First Architecture — Privacy by Design */}
        <PrivacySection />

        {/* Section 8: Who NORVA Is Built For */}
        <AudienceSection />

        {/* Section 9: Frequently Asked Questions & Availability Status */}
        <FAQSection />

        {/* Section 10: Final Download Section */}
        <DownloadSection onDownloadClick={handleDownload} />
      </main>

      {/* Footer: Comprehensive Links, Architecture & Legal */}
      <Footer onOpenModal={handleOpenModal} onNavigate={handleNavigate} />

      <DownloadAuthModal
        isOpen={downloadAuthModal.open}
        platform={downloadAuthModal.platform}
        onClose={() => setDownloadAuthModal(prev => ({ ...prev, open: false }))}
        onAuthenticated={(user, provider) => {
          const p = downloadAuthModal.platform
          setDownloadAuthModal({ open: false, platform: p })
          triggerActualDownload(p, user, provider)
        }}
      />

      {/* Interactive Product Demo Modal */}
      <DemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        onDownloadClick={handleDownload}
      />

      {/* Privacy Policy, Terms & Conditions, and Contact Modals */}
      <LegalContactModals
        activeModal={activeModal}
        onClose={handleCloseModal}
      />
    </div>
  )
}
