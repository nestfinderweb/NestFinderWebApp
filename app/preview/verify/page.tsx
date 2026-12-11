import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Head } from '../_components/Market'
import { display, mono } from '../_components/fonts'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Email confirmation',
  description: 'Design preview of the page a NestFinder email link opens. Nothing is checked.',
  alternates: { canonical: '/verify' },
  robots: { index: false, follow: false },
}

const STATES = {
  ok: {
    label: 'Confirmed',
    title: 'You’re signed in',
    text: 'Your email is confirmed. You can post a brief, or see who is looking to buy near you.',
  },
  checking: {
    label: 'Checking',
    title: 'Confirming your email',
    text: 'This takes a moment. You don’t need to do anything.',
  },
  expired: {
    label: 'Expired',
    title: 'That link has expired',
    text: 'Links last for an hour, to keep your account safe. Ask for a new one and you’ll be signed in.',
  },
  failed: {
    label: 'Failed',
    title: 'That link didn’t work',
    text: 'It may have been used already, or part of it was lost when it was copied. Signing in again sends a fresh one.',
  },
} as const
type State = keyof typeof STATES

/**
 * Design preview of the page the link in a confirmation email opens. It does not replace /verify,
 * and it only shows what each outcome looks like.
 */
export default function VerifyPreviewPage({ searchParams }: { searchParams: { state?: string } }) {
  const state: State = searchParams.state && searchParams.state in STATES ? (searchParams.state as State) : 'ok'
  const { title, text } = STATES[state]
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`}>
      <Nav base="/" />
      <main>
        <section className="mk-head">
          <Head scene={3} tall>
            <div className="si-card vf-card glass" role="status">
              <span className="code mono vf-state" data-state={state}>
                {state === 'ok' ? 'Email confirmed' : state === 'checking' ? 'One moment' : 'Not signed in'}
              </span>
              <h1 className="display">{title}</h1>
              <p className="si-lede">{text}</p>
              {state === 'checking' && <div className="vf-bar" aria-hidden="true" />}
              {state === 'ok' && (
                <div className="vf-actions">
                  <Link className="btn btn-ink" href="/dashboard">
                    Go to your briefs
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-quiet" href="/market">
                    Browse buyers
                  </Link>
                </div>
              )}
              {(state === 'expired' || state === 'failed') && (
                <>
                  <div className="vf-actions">
                    <Link className="btn btn-ink" href="/signin">
                      {state === 'expired' ? 'Send me a new one' : 'Sign in again'}
                      <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="si-foot">
                    Still stuck? <Link href="/contact">Contact us</Link> and we&rsquo;ll help.
                  </p>
                </>
              )}
            </div>
          </Head>
        </section>
      </main>
      <Footer />
      <PreviewBar
        note="Design preview, nothing is checked"
        options={(Object.keys(STATES) as State[]).map((s) => ({ label: STATES[s].label, href: `/verify?state=${s}`, current: s === state }))}
        links={[
          { label: 'Sign in', href: '/signin' },
          { label: 'Landing page', href: '/' },
        ]}
      />
    </div>
  )
}
