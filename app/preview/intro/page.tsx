import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Compose, Head } from '../_components/Market'
import { DISTRICTS, range } from '../_components/data'
import { display, mono } from '../_components/fonts'
import { MORE_BRIEFS } from '../_components/market-data'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Message a buyer',
  description: 'Design preview of a new NestFinder page for writing to a buyer. Nothing is sent.',
  alternates: { canonical: '/intro' },
  robots: { index: false, follow: false },
}

/**
 * Design preview of the page a homeowner writes to one buyer from. It does not replace /intro, and nothing is sent.
 */
export default function IntroPreviewPage({ searchParams }: { searchParams: { buyer?: string } }) {
  const all = DISTRICTS.flatMap((d, scene) => [...d.briefs, ...(MORE_BRIEFS[d.code] ?? [])].map((brief) => ({ brief, district: d, scene })))
  const { brief, district, scene } = all.find((x) => x.brief.id === searchParams.buyer) ?? all[0]
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`}>
      <Nav base="/" />
      <main>
        <section className="mk-head">
          <Head scene={scene} tall>
            <div className="si-card in-card glass">
              <Link className="si-back" href={`/market?postcode=${district.code}`}>
                <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                Buyers in {district.code}
              </Link>
              <h1 className="display">Write to this buyer</h1>
              <div className="in-brief">
                <div className="bf-card-meta">
                  {brief.areas.map((a) => (
                    <span key={a} className="code mono">
                      {a}
                    </span>
                  ))}
                  <span className="bf-when">Posted {brief.posted.toLowerCase()}</span>
                </div>
                <div className="bf-card-budget display tnum">{range(brief.min, brief.max)}</div>
                <div className="bf-card-kind">
                  {brief.beds} · {brief.type} · {brief.position}
                </div>
                <p className="bf-card-note">&ldquo;{brief.note}&rdquo;</p>
              </div>
              <Compose />
            </div>
          </Head>
        </section>
      </main>
      <Footer />
      <PreviewBar
        note="Design preview, nothing is sent"
        options={[]}
        links={[
          { label: 'Market', href: `/market?postcode=${district.code}` },
          { label: 'Landing page', href: '/' },
        ]}
      />
    </div>
  )
}
