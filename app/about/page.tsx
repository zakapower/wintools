import type { Metadata } from 'next'
import { AboutView } from '@/components/AboutView'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'О проекте',
  description: 'О проекте WinTools — генераторе autounattend.xml для Windows 11.',
}

export default function AboutPage() {
  return <AboutView />
}
