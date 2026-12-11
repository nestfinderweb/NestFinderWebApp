import type { Metadata } from 'next'
import Quiz from '../_components/Quiz'
import { DISTRICTS } from '../_components/data'
import { display, mono } from '../_components/fonts'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'About your home',
  description: 'Design preview of a new NestFinder page for homeowners, with sample buyers. Nothing is saved.',
  alternates: { canonical: '/quiz' },
  robots: { index: false, follow: false },
}

/**
 * Design preview of the questions a homeowner answers before seeing buyers. It does not replace /quiz.
 */
export default function QuizPreviewPage({ searchParams }: { searchParams: { postcode?: string } }) {
  const code = (searchParams.postcode ?? '').toUpperCase()
  const index = Math.max(0, DISTRICTS.findIndex((d) => d.code === code))
  const district = DISTRICTS[index]
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`}>
      <Nav base="/" />
      <main>
        <header className="bf-intro wrap">
          <h1 className="display">Tell us about your home</h1>
          <p className="ban-sub">
            A few answers narrow the buyers in {district.code} down to the ones who&rsquo;d want it. Skip any you like.
          </p>
        </header>
        <Quiz key={district.code} index={index} />
      </main>
      <Footer />
      <PreviewBar
        note="Design preview with sample buyers"
        options={DISTRICTS.map((d) => ({ label: d.code, href: `/quiz?postcode=${d.code}`, current: d.code === district.code }))}
        links={[
          { label: 'Market', href: `/market?postcode=${district.code}` },
          { label: 'Landing page', href: '/' },
        ]}
      />
    </div>
  )
}
