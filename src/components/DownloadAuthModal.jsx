import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { NorvaBot } from './CactusSVG'

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  )
}

export function DownloadAuthModal({ isOpen, platform = 'mac', onClose, onAuthenticated }) {
  const [mode, setMode] = useState('signup') // 'signup' | 'signin'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  useEffect(() => {
    if (isOpen) {
      setError('')
      setInfoMsg('')
      setLoading(false)
      setGoogleLoading(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const platformLabel = platform === 'windows' ? 'Windows (.exe)' : 'macOS (.dmg)'

  const handleGoogleLogin = async () => {
    if (!supabase) {
      setError('Authentication is not configured yet.')
      return
    }
    setError('')
    setGoogleLoading(true)
    try {
      sessionStorage.setItem('norva_pending_download', platform)
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      })
      if (oauthErr) {
        sessionStorage.removeItem('norva_pending_download')
        setError(oauthErr.message || 'Could not start Google sign-in.')
        setGoogleLoading(false)
      }
    } catch (err) {
      sessionStorage.removeItem('norva_pending_download')
      setError(err?.message || 'Google sign-in failed.')
      setGoogleLoading(false)
    }
  }

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    if (!supabase) {
      setError('Authentication is not configured yet.')
      return
    }
    const cleanEmail = email.trim()
    if (!cleanEmail || !password) {
      setError('Please enter both email and password.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setError('')
    setInfoMsg('')
    setLoading(true)
    try {
      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        })
        if (signUpErr) {
          setError(signUpErr.message)
        } else if (data?.session?.user) {
          onAuthenticated(data.session.user, 'email')
        } else if (data?.user) {
          setInfoMsg('Check your email to confirm your account, then sign in or use Google for instant download.')
        }
      } else {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })
        if (signInErr) {
          setError(signInErr.message)
        } else if (data?.user) {
          onAuthenticated(data.user, 'email')
        }
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-[420px] rounded-[24px] bg-[#FAF9F7] border border-[#E8E6E1] shadow-2xl p-6 sm:p-8 text-[#17171C]"
        >
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-2 rounded-full text-[#71717A] hover:text-[#17171C] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-11 h-11 rounded-2xl bg-white border border-[#E8E6E1] shadow-xs flex items-center justify-center mb-3">
              <NorvaBot size={26} />
            </div>
            <h3 className="text-[22px] font-medium tracking-tight" style={{ fontFamily: "'Switzer', sans-serif" }}>
              Sign in to download NORVA
            </h3>
            <p className="text-[13.5px] text-[#5A5A66] mt-1">
              Get your {platformLabel} beta installer &amp; release updates.
            </p>
          </div>

          {/* Option 1: Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-white border border-[#E2E0DA] hover:border-[#C9C6BE] hover:bg-[#F5F4F0] text-[#17171C] text-[14px] font-medium transition-all shadow-xs cursor-pointer disabled:opacity-60"
          >
            {googleLoading ? <Loader2 size={17} className="animate-spin" /> : <GoogleGlyph />}
            <span>{googleLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#E8E6E1]" />
            <span className="text-[11.5px] uppercase tracking-wider text-[#8E8E98] font-medium">or</span>
            <div className="flex-1 h-px bg-[#E8E6E1]" />
          </div>

          {/* Option 2: Email + Password */}
          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8E98]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E2E0DA] focus:border-[#7B5CF0] focus:outline-none text-[14px]"
              />
            </div>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8E98]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 characters)"
                required
                minLength={6}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E2E0DA] focus:border-[#7B5CF0] focus:outline-none text-[14px]"
              />
            </div>

            {error && (
              <div className="text-[12.5px] text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}
            {infoMsg && (
              <div className="text-[12.5px] text-[#5B3FD9] bg-[#F3EFFF] border border-[#DDD2FE] rounded-lg px-3 py-2">
                {infoMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#17171C] hover:bg-black text-white text-[14px] font-medium transition-all cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <span>{mode === 'signup' ? 'Create Account & Download' : 'Sign In & Download'}</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div className="mt-4 text-center text-[12.5px] text-[#5A5A66]">
            {mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signin'); setError(''); setInfoMsg('') }}
                  className="text-[#7B5CF0] font-medium hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                New to NORVA?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setError(''); setInfoMsg('') }}
                  className="text-[#7B5CF0] font-medium hover:underline cursor-pointer"
                >
                  Create account
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
