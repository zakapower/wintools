'use client'

import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useApp } from '@/context/AppContext'
import { applyDocumentTitle } from '@/lib/documentTitle'

export function DocumentTitle() {
  const { lang } = useApp()
  const pathname = usePathname()

  useLayoutEffect(() => {
    applyDocumentTitle(pathname, lang)

    // Next.js App Router writes <title> from static metadata after navigation.
    // Observe <title> directly (and head childList for title insertion) instead of
    // firing on every <link>/<style> mutation in document.head.
    let titleObserver: MutationObserver | null = null

    const watchTitle = (el: HTMLTitleElement | null) => {
      titleObserver?.disconnect()
      titleObserver = null
      if (!el) return
      titleObserver = new MutationObserver(() => {
        applyDocumentTitle(pathname, lang)
      })
      titleObserver.observe(el, {
        childList: true,
        characterData: true,
        subtree: true,
      })
    }

    watchTitle(document.head.querySelector('title'))

    const headObserver = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLTitleElement) {
            applyDocumentTitle(pathname, lang)
            watchTitle(node)
            return
          }
        }
      }
    })
    headObserver.observe(document.head, { childList: true })

    return () => {
      headObserver.disconnect()
      titleObserver?.disconnect()
    }
  }, [pathname, lang])

  return null
}
