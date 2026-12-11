import type { Metadata } from 'next'
import CityMap from './_components/CityMap'
import HeroSwitch, { type Variant } from './_components/Banners'
import { display, mono } from './_components/fonts'
import Hero from './_components/Hero'
import { Closing, Footer, HowItWorks, Nav, Privacy, Questions, Sides } from './_components/Sections'
import './preview.css'

export const metadata: Metadata = {
  description: "Buyers post what they want and what they'll pay. Enter your postcode to see who is looking to buy in your area before you list, or post a brief and let homeowners come to you.",
  alternates: { canonical: '/' },
}

/**
 * Design preview of a new landing page. It does not replace the home page,
 * and every figure on it is hard-coded sample content (see _components/data.ts).
 */
const VARIANTS: Variant[] = ['morning', 'model', 'question', 'map']

export default function LandingPreviewPage({ searchParams }: { searchParams: { hero?: string } }) {
  // ?hero= picks which banner option is showing; the switch at the bottom of the page changes it.
  // The code-drawn map is only sent to the browser when the map option is the one showing.
  const variant = VARIANTS.find((v) => v === searchParams.hero) ?? 'morning'
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`} data-mode="seller">
      <Nav />
      <main>
        <HeroSwitch variant={variant}>
          {variant === 'map' && (
            <Hero>
              <CityMap />
            </Hero>
          )}
        </HeroSwitch>
        <HowItWorks />
        <Sides />
        <Privacy />
        <Questions />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}
