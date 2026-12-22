'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'

export interface SwipeRoute {
  readonly href: string
  readonly label: string
}

const IGNORE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="slider"], .site-menu, .select__menu, .settings__panel'

const SHOW_THRESHOLD = 18
const COMMIT_THRESHOLD = 65

function hasHorizontalScrollableAncestor(target: EventTarget | null): boolean {
  let node = target instanceof Element ? target : null
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.matches(IGNORE_SELECTOR)) return true
    if (node.scrollWidth > node.clientWidth + 2) {
      const ox = getComputedStyle(node).overflowX
      if (ox === 'auto' || ox === 'scroll') return true
    }
    node = node.parentElement
  }
  return false
}

function resolveTabIndex(pathname: string, routes: readonly SwipeRoute[]): number {
  for (let i = 0; i < routes.length; i++) {
    const { href } = routes[i]
    if (href === '/') {
      if (pathname === '/') return i
    } else if (pathname === href || pathname.startsWith(`${href}/`)) {
      return i
    }
  }
  return -1
}

export function useSwipeNav(routes: readonly SwipeRoute[]) {
  const pathname = usePathname()
  const router = useRouter()
  const indicatorRef = useRef<HTMLDivElement | null>(null)
  const labelRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const currentIndex = resolveTabIndex(pathname, routes)
    if (currentIndex === -1) return

    let active = false
    let lockedHorizontal = false
    let startX = 0
    let startY = 0
    let shown = false
    let lastSide: 'left' | 'right' | null = null

    const hideIndicator = () => {
      if (!shown) return
      shown = false
      const el = indicatorRef.current
      if (!el) return
      el.classList.remove('is-dragging', 'is-ready')
      el.style.opacity = '0'
      const exitX = lastSide === 'left' ? -14 : 14
      el.style.transform = `translate3d(${exitX}px, -50%, 0) scale(0.88)`
    }

    const updateIndicator = (dx: number) => {
      const el = indicatorRef.current
      if (!el) return

      const absDx = Math.abs(dx)
      const nextIndex = dx < 0 ? currentIndex + 1 : currentIndex - 1

      if (absDx <= SHOW_THRESHOLD || nextIndex < 0 || nextIndex >= routes.length) {
        hideIndicator()
        return
      }

      const target = routes[nextIndex]
      const side: 'left' | 'right' = dx > 0 ? 'left' : 'right'
      const progress = Math.min(1, (absDx - SHOW_THRESHOLD) / (COMMIT_THRESHOLD - SHOW_THRESHOLD))
      const isReady = absDx >= COMMIT_THRESHOLD

      const opacity = 0.25 + progress * 0.75
      const scale = 0.88 + progress * 0.12
      const offsetX = (1 - progress) * 14 * (side === 'left' ? -1 : 1)

      if (lastSide !== side) {
        el.classList.toggle('swipe-indicator--left', side === 'left')
        el.classList.toggle('swipe-indicator--right', side === 'right')
        lastSide = side
      }

      const labelEl = labelRef.current
      if (labelEl && labelEl.textContent !== target.label) {
        labelEl.textContent = target.label
      }

      el.classList.add('is-dragging')
      el.classList.toggle('is-ready', isReady)
      el.style.opacity = String(opacity)
      el.style.transform = `translate3d(${offsetX}px, -50%, 0) scale(${scale})`
      shown = true
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        active = false
        lockedHorizontal = false
        hideIndicator()
        return
      }
      if (!window.matchMedia('(max-width: 720px)').matches) return
      if (document.documentElement.classList.contains('menu-open')) return

      const touch = e.touches[0]
      if (touch.clientX < 20 || touch.clientX > window.innerWidth - 20) return
      if (hasHorizontalScrollableAncestor(e.target)) return

      active = true
      lockedHorizontal = false
      startX = touch.clientX
      startY = touch.clientY
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!active) return
      if (e.touches.length !== 1) {
        active = false
        lockedHorizontal = false
        hideIndicator()
        return
      }
      const touch = e.touches[0]
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)

      if (!lockedHorizontal) {
        if (absDy > 24 && absDy > absDx) {
          active = false
          hideIndicator()
          return
        }
        if (absDx <= SHOW_THRESHOLD || absDy > 60 || absDx < absDy * 1.2) {
          hideIndicator()
          return
        }
        lockedHorizontal = true
      }

      updateIndicator(dx)
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (!active) return
      const wasLocked = lockedHorizontal
      active = false
      lockedHorizontal = false
      hideIndicator()

      const touch = e.changedTouches[0]
      if (!touch) return

      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)
      if (absDx < COMMIT_THRESHOLD) return
      if (!wasLocked && (absDy > 60 || absDx < absDy * 1.2)) return

      const nextIndex = dx < 0 ? currentIndex + 1 : currentIndex - 1
      if (nextIndex < 0 || nextIndex >= routes.length) return
      router.push(routes[nextIndex].href)
    }

    const onTouchCancel = () => {
      active = false
      lockedHorizontal = false
      hideIndicator()
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchCancel, { passive: true })
    return () => {
      hideIndicator()
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchCancel)
    }
  }, [pathname, router, routes])

  return { indicatorRef, labelRef }
}
