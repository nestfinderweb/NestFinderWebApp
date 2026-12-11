import { ChevronDown } from 'lucide-react'

/**
 * Preview-only, small screens: the note that stays in the corner. Tapping it jumps to the preview options,
 * which sit in the page on a phone so they don't cover it.
 */
export default function PreviewChip({ note }: { note: string }) {
  return (
    <a className="switch-chip" href="#nf-options">
      <span>{note}</span>
      <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
    </a>
  )
}
