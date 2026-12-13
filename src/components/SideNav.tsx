'use client'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useApp } from '@/context/AppContext'
import { NAV_SECTIONS } from '@/lib/types'
import './SideNav.css'

const SECTION_IDS = NAV_SECTIONS.map((s) => s.id)

const SCROLL_CANCEL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
])

function measureHeaderOffset(): number {
  const scope =
    document.querySelector('.generator') ?? document.documentElement
  const styles = getComputedStyle(scope)
  const headerEl = document.querySelector('.site-header')
  let header = 56
  if (headerEl instanceof HTMLElement) {
    const measured = headerEl.getBoundingClientRect().height
    if (measured > 0) {
      header = measured
      const px = `${Math.floor(measured)}px`
      if (document.documentElement.style.getPropertyValue('--header-h') !== px) {
        document.documentElement.style.setProperty('--header-h', px)
      }
    }
  } else {
    const headerRaw = getComputedStyle(document.documentElement)
      .getPropertyValue('--header-h')
      .trim()
    const headerParsed = Number.parseFloat(headerRaw)
    if (Number.isFinite(headerParsed)) header = headerParsed
  }
  const stickyNav = styles.getPropertyValue('--side-nav-sticky-h').trim()
  const nav = Number.parseFloat(stickyNav)
  const navH = Number.isFinite(nav) ? nav : 0
  return header + (navH > 0 ? navH : 16)
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let scrollRaf = 0
let cancelActiveSmoothScroll: (() => void) | null = null

function stopSmoothScroll() {
  if (cancelActiveSmoothScroll) {
    cancelActiveSmoothScroll()
    cancelActiveSmoothScroll = null
  }
}

function smoothScrollTo(
  el: HTMLElement,
  offset: number,
  duration = 720,
) {
  const start = window.scrollY
  const target = Math.max(
    0,
    el.getBoundingClientRect().top + window.scrollY - offset,
  )
  const diff = target - start
  if (Math.abs(diff) < 1) return Promise.resolve()

  if (prefersReducedMotion() || duration <= 0) {
    window.scrollTo(0, target)
    return Promise.resolve()
  }

  stopSmoothScroll()
  document.body.classList.add('is-programmatic-scroll')

  return new Promise<void>((resolve) => {
    let finished = false
    const t0 = performance.now()

    function cleanup() {
      if (finished) return
      finished = true
      if (scrollRaf) {
        window.cancelAnimationFrame(scrollRaf)
        scrollRaf = 0
      }
      window.removeEventListener('wheel', onUserScroll)
      window.removeEventListener('touchstart', onUserScroll)
      window.removeEventListener('keydown', onUserKey)
      document.body.classList.remove('is-programmatic-scroll')
      if (cancelActiveSmoothScroll === cleanup) {
        cancelActiveSmoothScroll = null
      }
      resolve()
    }

    function onUserScroll() {
      cleanup()
    }

    function onUserKey(e: KeyboardEvent) {
      if (SCROLL_CANCEL_KEYS.has(e.key)) {
        cleanup()
      }
    }

    cancelActiveSmoothScroll = cleanup
    window.addEventListener('wheel', onUserScroll, { passive: true })
    window.addEventListener('touchstart', onUserScroll, { passive: true })
    window.addEventListener('keydown', onUserKey, { passive: true })

    function frame(now: number) {
      if (finished) return
      const t = Math.min(1, (now - t0) / duration)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      window.scrollTo(0, start + diff * eased)
      if (t < 1) {
        scrollRaf = window.requestAnimationFrame(frame)
      } else {
        cleanup()
      }
    }
    scrollRaf = window.requestAnimationFrame(frame)
  })
}

/** Owns scroll-spy state so the heavy generator form does not re-render on scroll. */
export function SideNav() {
  const { lang, t } = useApp()
  const [activeId, navigate, getOffset] = useActiveSection(SECTION_IDS)
  const navRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map())
  const pillRef = useRef<HTMLSpanElement>(null)
  const pillReady = useRef(false)

  const syncPill = useCallback(() => {
    const list = listRef.current
    const pill = pillRef.current
    const link = linkRefs.current.get(activeId)
    if (!list || !pill || !link) return
    const listRect = list.getBoundingClientRect()
    const linkRect = link.getBoundingClientRect()
    pill.style.transform = `translate3d(0, ${linkRect.top - listRect.top + list.scrollTop}px, 0)`
    pill.style.height = `${linkRect.height}px`
    if (!pillReady.current) {
      pillReady.current = true
      pill.classList.add('side-nav__pill--ready')
    }
  }, [activeId])

  useLayoutEffect(() => {
    syncPill()
  }, [syncPill, lang])

  useLayoutEffect(() => {
    const navEl = navRef.current
    const generatorEl = document.querySelector('.generator')
    if (!(navEl instanceof HTMLElement) || !(generatorEl instanceof HTMLElement)) {
      return
    }
    const nav = navEl
    const generator = generatorEl

    function syncStickyHeight() {
      const mobile = window.matchMedia('(max-width: 860px)').matches
      if (!mobile) {
        generator.style.removeProperty('--side-nav-sticky-h')
        return
      }
      const height = Math.ceil(nav.getBoundingClientRect().height)
      if (height > 0) {
        generator.style.setProperty('--side-nav-sticky-h', `${height}px`)
      }
    }

    syncStickyHeight()
    const ro = new ResizeObserver(syncStickyHeight)
    ro.observe(nav)
    window.addEventListener('resize', syncStickyHeight, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', syncStickyHeight)
      generator.style.removeProperty('--side-nav-sticky-h')
    }
  }, [lang])

  useEffect(() => {
    const link = linkRefs.current.get(activeId)
    const list = listRef.current
    if (!link || !list) return
    if (!window.matchMedia('(max-width: 860px)').matches) return

    const listRect = list.getBoundingClientRect()
    const linkRect = link.getBoundingClientRect()
    const pad = 12
    let delta = 0
    if (linkRect.left < listRect.left + pad) {
      delta = linkRect.left - listRect.left - pad
    } else if (linkRect.right > listRect.right - pad) {
      delta = linkRect.right - listRect.right + pad
    } else {
      return
    }
    list.scrollBy({
      left: delta,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [activeId])

  useEffect(() => {
    window.addEventListener('resize', syncPill, { passive: true })
    return () => window.removeEventListener('resize', syncPill)
  }, [syncPill])

  return (
    <nav ref={navRef} className="side-nav" aria-label={t('Разделы', 'Sections')}>
      <p className="side-nav__title">{t('Разделы', 'Sections')}</p>
      <div className="side-nav__track">
        <span ref={pillRef} className="side-nav__pill" aria-hidden />
        <ul className="side-nav__list" ref={listRef}>
          {NAV_SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                ref={(node) => {
                  if (node) linkRefs.current.set(s.id, node)
                  else linkRefs.current.delete(s.id)
                }}
                href={`#${s.id}`}
                aria-current={activeId === s.id ? 'location' : undefined}
                className={
                  activeId === s.id
                    ? 'side-nav__link side-nav__link--active'
                    : 'side-nav__link'
                }
                onClick={(e) => {
                  e.preventDefault()
                  const el = document.getElementById(s.id)
                  if (!el) return
                  navigate(s.id)
                  void smoothScrollTo(el, getOffset())
                }}
              >
                {lang === 'ru' ? s.ru : s.en}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export function useActiveSection(ids: readonly string[]) {
  const [activeId, setActiveId] = useState(ids[0] ?? '')
  const lockedUntil = useRef(0)
  const lockTarget = useRef<string | null>(null)
  const activeRef = useRef(ids[0] ?? '')
  const topsRef = useRef<Array<{ id: string; top: number }>>([])
  const offsetRef = useRef(72)
  const raf = useRef(0)
  const trailing = useRef(0)
  const lastCommit = useRef(0)
  const lastDocHeight = useRef(0)

  const syncHash = useCallback((id: string) => {
    if (!id) return
    const next = `#${id}`
    if (window.location.hash === next) return
    try {
      history.replaceState(null, '', next)
    } catch {
      /* ignore rate-limit / security errors (e.g. Safari) */
    }
  }, [])

  const navigate = useCallback(
    (id: string) => {
      lockTarget.current = id
      lockedUntil.current = performance.now() + 850
      activeRef.current = id
      setActiveId(id)
      syncHash(id)
    },
    [syncHash],
  )

  const getOffset = useCallback(() => offsetRef.current, [])

  useEffect(() => {
    if (!ids.length) return

    function refreshOffset() {
      offsetRef.current = measureHeaderOffset()
    }

    function cacheTops() {
      const y = window.scrollY
      topsRef.current = ids
        .map((id) => {
          const el = document.getElementById(id)
          if (!el) return null
          return { id, top: el.getBoundingClientRect().top + y }
        })
        .filter((x): x is { id: string; top: number } => Boolean(x))
      lastDocHeight.current = document.documentElement.scrollHeight
    }

    function pick(): string {
      const tops = topsRef.current
      if (!tops.length) return ids[0] ?? ''
      const scrollBottom = window.scrollY + window.innerHeight
      const docHeight = document.documentElement.scrollHeight
      if (docHeight - scrollBottom < 96) return tops[tops.length - 1].id
      const line = window.scrollY + offsetRef.current
      let next = tops[0].id
      for (const { id, top } of tops) {
        if (top <= line + 1) next = id
      }
      return next
    }

    function commit(next: string) {
      lastCommit.current = performance.now()
      activeRef.current = next
      setActiveId(next)
      syncHash(next)
    }

    function update(force = false) {
      if (lockTarget.current && performance.now() < lockedUntil.current) return
      lockTarget.current = null
      const next = pick()
      if (next === activeRef.current) return
      const now = performance.now()
      if (!force && now - lastCommit.current < 100) {
        window.clearTimeout(trailing.current)
        trailing.current = window.setTimeout(() => update(true), 100)
        return
      }
      window.clearTimeout(trailing.current)
      commit(next)
    }

    function onScroll() {
      if (raf.current) return
      raf.current = window.requestAnimationFrame(() => {
        raf.current = 0
        const height = document.documentElement.scrollHeight
        if (height !== lastDocHeight.current) cacheTops()
        update()
      })
    }

    function onResize() {
      refreshOffset()
      cacheTops()
      update(true)
    }

    refreshOffset()
    cacheTops()
    update(true)

    const ro = new ResizeObserver(refreshOffset)
    const headerEl = document.querySelector('.site-header')
    const sideNavEl = document.querySelector('.side-nav')
    if (headerEl) ro.observe(headerEl)
    if (sideNavEl) ro.observe(sideNavEl)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.cancelAnimationFrame(raf.current)
      window.clearTimeout(trailing.current)
      stopSmoothScroll()
    }
  }, [ids, syncHash])

  return [activeId, navigate, getOffset] as const
}
