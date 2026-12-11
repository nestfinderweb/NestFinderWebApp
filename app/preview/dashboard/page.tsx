import type { Metadata } from 'next'
import Dashboard from '../_components/Dashboard'
import { display, mono } from '../_components/fonts'
import { Footer, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Your briefs',
  description: 'Design preview of a new NestFinder dashboard, with sample briefs. Nothing is saved.',
  alternates: { canonical: '/dashboard' },
  robots: { index: false, follow: false },
}

/**
 * Design preview of a new dashboard. It does not replace /dashboard, and it shows sample briefs to anyone, signed in or not.
 */
export default function DashboardPreviewPage({ searchParams }: { searchParams: { state?: string } }) {
  const empty = searchParams.state === 'empty'
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`} data-mode="buyer">
      <Dashboard key={String(empty)} empty={empty} />
      <Footer />
      <PreviewBar
        note="Design preview with sample briefs"
        options={[
          { label: 'With briefs', href: '/dashboard', current: !empty },
          { label: 'Empty', href: '/dashboard?state=empty', current: empty },
        ]}
        links={[
          { label: 'Inbox', href: '/inbox' },
          { label: 'Sign in', href: '/signin' },
          { label: 'Landing page', href: '/' },
        ]}
      />
    </div>
  )
}
