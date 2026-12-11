import type { Metadata } from 'next'
import SignIn from '../_components/SignIn'
import { display, mono } from '../_components/fonts'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Design preview of a new NestFinder sign-in page. Nothing is sent.',
  alternates: { canonical: '/signin' },
  robots: { index: false, follow: false },
}

/**
 * Design preview of a new sign-in page. It does not replace /signin, and no code is sent from it.
 */
export default function SignInPreviewPage({ searchParams }: { searchParams: { step?: string } }) {
  const step = searchParams.step === 'code' ? 'code' : 'email'
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`}>
      <Nav base="/" />
      <main>
        <section className="mk-head">
          <SignIn key={step} start={step} />
        </section>
      </main>
      <Footer />
      <PreviewBar
        note="Design preview, nothing is sent"
        options={[
          { label: 'Email', href: '/signin', current: step === 'email' },
          { label: 'Code', href: '/signin?step=code', current: step === 'code' },
        ]}
        links={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Landing page', href: '/' },
        ]}
      />
    </div>
  )
}
