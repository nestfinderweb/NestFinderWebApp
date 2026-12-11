'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Head } from './Market'
import { SAMPLE_EMAIL } from './account-data'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DIGITS = 8

/**
 * Sign in with an emailed code, in two steps: your email, then the eight digits.
 * Nothing is sent from this preview, and any eight digits lead to the sample dashboard.
 */
export default function SignIn({ start }: { start: 'email' | 'code' }) {
  const router = useRouter()
  const [step, setStep] = useState(start)
  const [email, setEmail] = useState(start === 'code' ? SAMPLE_EMAIL : '')
  const [code, setCode] = useState('')
  const [focus, setFocus] = useState(false)
  const [error, setError] = useState('')
  const [resent, setResent] = useState(false)

  const sendCode = (event: React.FormEvent) => {
    event.preventDefault()
    if (!EMAIL.test(email.trim())) {
      setError('Enter your email address, like you@example.com')
      return
    }
    setError('')
    setStep('code')
  }

  const verify = (event: React.FormEvent) => {
    event.preventDefault()
    if (code.length !== DIGITS) {
      setError(`Enter all ${DIGITS} digits of your code`)
      return
    }
    router.push('/dashboard')
  }

  return (
    <Head scene={3} tall>
      <div className="si-card glass">
        {step === 'email' ? (
          <>
            <h1 className="display">Sign in to NestFinder</h1>
            <p className="si-lede">Enter your email and we&rsquo;ll send you an 8-digit code. There&rsquo;s no password to remember.</p>
            <form className="si-form" onSubmit={sendCode} noValidate>
              <label className="bf-label" htmlFor="si-email">
                Email address
              </label>
              <input
                id="si-email"
                className="bf-input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
              />
              {error && (
                <p className="bf-error" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-ink" type="submit">
                Send me a code
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </form>
            <p className="si-foot">
              New here? <Link href="/buy">Post a brief</Link> and your account is set up along the way.
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              className="si-back"
              onClick={() => {
                setStep('email')
                setCode('')
                setError('')
                setResent(false)
              }}
            >
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              Use a different email
            </button>
            <h1 className="display">Enter your code</h1>
            <p className="si-lede">
              We&rsquo;d send an 8-digit code to <b>{email.trim()}</b>
            </p>
            <form className="si-form" onSubmit={verify} noValidate>
              <label className="si-code">
                <span className="bf-label">8-digit code</span>
                <span className="si-cells" aria-hidden="true">
                  {Array.from({ length: DIGITS }, (_, i) => (
                    <span key={i} className="si-cell mono" data-on={focus && i === Math.min(code.length, DIGITS - 1)}>
                      {code[i] ?? ''}
                    </span>
                  ))}
                </span>
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, '').slice(0, DIGITS))
                    if (error) setError('')
                  }}
                  onFocus={() => setFocus(true)}
                  onBlur={() => setFocus(false)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={DIGITS}
                  autoFocus
                />
              </label>
              {error && (
                <p className="bf-error" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-ink" type="submit">
                Sign in
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </form>
            <p className="si-foot">
              {resent ? (
                'A new code would be on its way now'
              ) : (
                <>
                  Nothing arrived?{' '}
                  <button type="button" onClick={() => setResent(true)}>
                    Send a new code
                  </button>
                </>
              )}
            </p>
            <p className="si-preview">
              <b>Nothing was sent.</b> In this design preview, any 8 digits sign you in to a sample account.
            </p>
          </>
        )}
      </div>
    </Head>
  )
}
