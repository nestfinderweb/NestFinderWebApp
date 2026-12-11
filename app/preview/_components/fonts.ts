import { DM_Mono, Inter_Tight } from 'next/font/google'

export const display = Inter_Tight({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-display', display: 'swap' })
export const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' })
