import type { Metadata } from 'next'
import { ForBuyers } from '../_components/Audience'
import { display, mono } from '../_components/fonts'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'For buyers',
  description: "Post a brief with your budget, the home you want and where. Homeowners in those postcodes can read it and write to you before they list anywhere.",
  alternates: { canonical: '/for-buyers' },
}

/**
 * Design preview of a new "for buyers" page. It does not replace /for-buyers.
 */
export default function ForBuyersPreviewPage() {
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`} data-mode="buyer">
      <Nav base="/" />
      <ForBuyers />
      <Footer />
      <PreviewBar note="Design preview with sample buyers" options={[]} links={[{ label: 'For sellers', href: '/for-sellers' }, { label: 'Landing page', href: '/' }]} />
    </div>
  )
}
