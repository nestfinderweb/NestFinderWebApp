import type { Metadata } from 'next'
import Inbox from '../_components/Inbox'
import { display, mono } from '../_components/fonts'
import { Footer, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Inbox',
  description: 'Design preview of a new NestFinder inbox, with sample messages. Nothing is sent.',
  alternates: { canonical: '/inbox' },
  robots: { index: false, follow: false },
}

type Params = { state?: string; open?: string; brief?: string }

/**
 * Design preview of a new inbox. It does not replace /inbox, and it shows sample messages to anyone, signed in or not.
 */
export default function InboxPreviewPage({ searchParams }: { searchParams: Params }) {
  const empty = searchParams.state === 'empty'
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`} data-mode="buyer">
      <Inbox key={JSON.stringify(searchParams)} empty={empty} open={searchParams.open} brief={searchParams.brief} />
      <Footer />
      <PreviewBar
        note="Design preview with sample messages"
        options={[
          { label: 'With messages', href: '/inbox', current: !empty },
          { label: 'Empty', href: '/inbox?state=empty', current: empty },
        ]}
        links={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Sign in', href: '/signin' },
          { label: 'Landing page', href: '/' },
        ]}
      />
    </div>
  )
}
