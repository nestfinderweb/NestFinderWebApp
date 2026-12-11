import type { Metadata } from 'next'
import { ForSellers } from '../_components/Audience'
import { display, mono } from '../_components/fonts'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'For sellers',
  description: "See who wants to buy in your area before you list. Buyers post their budget and the home they want, and you can read the briefs for your postcode district.",
  alternates: { canonical: '/for-sellers' },
}

/**
 * Design preview of a new "for sellers" page. It does not replace /for-sellers.
 */
export default function ForSellersPreviewPage() {
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`}>
      <Nav base="/" />
      <ForSellers />
      <Footer />
      <PreviewBar note="Design preview with sample buyers" options={[]} links={[{ label: 'For buyers', href: '/for-buyers' }, { label: 'Landing page', href: '/' }]} />
    </div>
  )
}
