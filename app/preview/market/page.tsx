import type { Metadata } from 'next'
import { display, mono } from '../_components/fonts'
import Market from '../_components/Market'
import { Footer, Nav } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Buyers in your area',
  description: 'Design preview of a new NestFinder market page, with sample data.',
  alternates: { canonical: '/market' },
  robots: { index: false, follow: false },
}

/**
 * Design preview of a new market page (the list of buyers looking in a postcode district).
 * It does not replace /market, and every buyer on it is hard-coded sample content.
 */
export default function MarketPreviewPage({ searchParams }: { searchParams: { postcode?: string } }) {
  const query = typeof searchParams.postcode === 'string' ? searchParams.postcode : ''
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`} data-mode="seller">
      <Nav base="/" />
      <main>
        <Market key={query} query={query} />
      </main>
      <Footer />
    </div>
  )
}
