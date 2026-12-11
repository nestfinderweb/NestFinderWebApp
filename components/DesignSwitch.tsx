'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { DESIGN_COOKIE, SWITCHABLE_PAGES } from '@/lib/design-version'
import styles from './DesignSwitch.module.css'

type Design = 'new' | 'old'

/**
 * The small "New / Old" control in the corner of every page that exists in both designs.
 * It stores the choice in a cookie and reloads, and middleware.ts then serves that design.
 */
export default function DesignSwitch() {
  const pathname = usePathname()
  const [design, setDesign] = useState<Design | null>(null)

  useEffect(() => {
    // the address in the browser, which is the ordinary one even when the new design is being served
    if (!SWITCHABLE_PAGES.includes(window.location.pathname)) {
      setDesign(null)
      return
    }
    const old = document.cookie.split('; ').includes(`${DESIGN_COOKIE}=old`)
    setDesign(old ? 'old' : 'new')
  }, [pathname])

  if (!design) return null

  const choose = (next: Design) => {
    if (next === design) return
    document.cookie = `${DESIGN_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`
    window.location.reload()
  }

  return (
    <div className={`${styles.switch} ${design === 'new' ? styles.isNew : ''}`} role="group" aria-label="Site design">
      <span className={styles.label}>Design</span>
      <button type="button" className={styles.opt} aria-pressed={design === 'new'} onClick={() => choose('new')}>
        New
      </button>
      <button type="button" className={styles.opt} aria-pressed={design === 'old'} onClick={() => choose('old')}>
        Old
      </button>
    </div>
  )
}
