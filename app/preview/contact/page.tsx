import type { Metadata } from 'next'
import ContactForm from '../_components/ContactForm'
import { display, mono } from '../_components/fonts'
import { Footer, Nav, PreviewBar } from '../_components/Sections'
import '../preview.css'

export const metadata: Metadata = {
  title: 'Contact',
  description: "Send NestFinder a question, a problem or an idea.",
  alternates: { canonical: '/contact' },
}

/**
 * Design preview of a new contact page. It does not replace /contact, and nothing typed into it is sent.
 */
export default function ContactPreviewPage() {
  return (
    <div className={`nfp ${display.variable} ${mono.variable}`}>
      <Nav base="/" />
      <main className="ct wrap">
        <header className="bf-intro">
          <h1 className="display">Contact us</h1>
          <p className="ban-sub">A question, a problem or an idea. We usually reply within 24 hours, and you don&rsquo;t need an account.</p>
        </header>
        <ContactForm />
      </main>
      <Footer />
      <PreviewBar note="Design preview, nothing is sent" options={[]} links={[{ label: 'Landing page', href: '/' }]} />
    </div>
  )
}
