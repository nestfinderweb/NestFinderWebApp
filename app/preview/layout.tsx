import type { Viewport } from 'next'

/**
 * Lets the new design draw to the very edges of a phone screen. The pages then keep their own content clear of the
 * notch and the home indicator with env(safe-area-inset-*) in preview.css.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return children
}
