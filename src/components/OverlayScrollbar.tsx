'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import './OverlayScrollbar.css'

const HIDE_DELAY_MS = 900
const MIN_THUMB = 36
const EDGE = 2
const SIZE_EPS = 8

export function OverlayScrollbar() {
  const pathname = usePathname()
  const [needed, setNeeded] = useState(false)
  const railRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLButtonElement>(null)
  const hideTimer = useRef(0)
  const raf = useRef(0)
  const resizeRaf = useRef(0)
  const moveRaf = useRef(0)
  const pendingDragY = useRef(0)
  const drag = useRef<{ startY: number; startTop: number } | null>(null)
  const dragCleanup = useRef<(() => void) | null>(null)
  const hovering = useRef(false)
  const headerH = useRef(0)
  const lastSize = useRef({ view: 0, total: 0 })
  const lastApplied = useRef({ top: -1, height: -1 })
  const metrics = useRef({
    view: 0,
    total: 0,
    thumbHeight: MIN_THUMB,
    thumbTop: EDGE,
    track: 0,
  })
  const activeRef = useRef(false)
  const hideScheduleAt = useRef(0)

  const applyThumb = useCallback((top: number, height: number) => {
    const thumb = thumbRef.current
    if (!thumb) return
    if (
      lastApplied.current.top === top &&
      lastApplied.current.height === height
    ) {
      return
    }
    if (lastApplied.current.top !== top) {
      thumb.style.transform = `translate3d(0, ${top}px, 0)`
      lastApplied.current.top = top
    }
    if (lastApplied.current.height !== height) {
      thumb.style.height = `${height}px`
      lastApplied.current.height = height
    }
  }, [])

  const stopDrag = useCallback(() => {
    if (dragCleanup.current) {
      dragCleanup.current()
      dragCleanup.current = null
    }
    drag.current = null
    document.body.classList.remove('is-overlay-dragging')
    if (moveRaf.current) {
      window.cancelAnimationFrame(moveRaf.current)
      moveRaf.current = 0
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      setNeeded(false)
      return
    }

    const root = document.documentElement

    function setActiveClass(on: boolean) {
      const rail = railRef.current
      if (!rail) return
      rail.classList.toggle('overlay-scrollbar--active', on)
    }

    function measureHeaderHeight(): number {
      const header = document.querySelector('.site-header')
      return header instanceof HTMLElement
        ? Math.round(header.getBoundingClientRect().height)
        : 0
    }

    function layout(nextHeaderH?: number) {
      // Read phase: measure all layout properties before any style writes.
      const view = root.clientHeight
      const total = root.scrollHeight
      const scrollTop = root.scrollTop
      const h = nextHeaderH ?? headerH.current
      const railClientH = railRef.current?.clientHeight || 0
      const canScroll = total > view + 1

      metrics.current.view = view
      metrics.current.total = total
      lastSize.current = { view, total }

      // Write phase: update header CSS var only when changed.
      if (nextHeaderH !== undefined && nextHeaderH !== headerH.current) {
        headerH.current = nextHeaderH
        root.style.setProperty('--header-h', `${nextHeaderH}px`)
      }

      setNeeded((prev) => (prev === canScroll ? prev : canScroll))

      if (!canScroll) {
        if (activeRef.current) {
          activeRef.current = false
          setActiveClass(false)
        }
        return
      }

      const railH = railClientH || Math.max(0, view - h)
      const track = Math.max(0, railH - EDGE * 2)
      const ratio = view / total
      const rawHeight = Math.max(MIN_THUMB, Math.round(track * ratio))
      const prevHeight = metrics.current.thumbHeight
      const height =
        Math.abs(rawHeight - prevHeight) <= 2 ? prevHeight : rawHeight
      const maxTop = Math.max(0, track - height)

      metrics.current.track = track
      metrics.current.thumbHeight = height

      const top =
        total === view
          ? EDGE
          : EDGE + Math.round((scrollTop / (total - view)) * maxTop)
      metrics.current.thumbTop = Math.min(EDGE + maxTop, Math.max(EDGE, top))
      applyThumb(metrics.current.thumbTop, height)
    }

    function syncThumb() {
      const { view, total, thumbHeight, track } = metrics.current
      if (total <= view) return
      const maxTop = Math.max(0, track - thumbHeight)
      const top =
        EDGE + Math.round((root.scrollTop / (total - view)) * maxTop)
      metrics.current.thumbTop = Math.min(EDGE + maxTop, Math.max(EDGE, top))
      applyThumb(metrics.current.thumbTop, thumbHeight)
    }

    function scheduleHide() {
      const now = performance.now()
      if (hideTimer.current && now - hideScheduleAt.current < 120) return
      hideScheduleAt.current = now
      window.clearTimeout(hideTimer.current)
      hideTimer.current = window.setTimeout(() => {
        hideTimer.current = 0
        if (!drag.current && !hovering.current) {
          activeRef.current = false
          setActiveClass(false)
        }
      }, HIDE_DELAY_MS)
    }

    function show() {
      if (!activeRef.current) {
        activeRef.current = true
        setActiveClass(true)
      }
      scheduleHide()
    }

    function onScroll() {
      if (raf.current) return
      raf.current = window.requestAnimationFrame(() => {
        raf.current = 0
        if (drag.current) return
        syncThumb()
        show()
      })
    }

    const initialHeaderH = measureHeaderHeight()
    layout(initialHeaderH)

    function onResize() {
      if (resizeRaf.current) return
      resizeRaf.current = window.requestAnimationFrame(() => {
        resizeRaf.current = 0
        const view = root.clientHeight
        const total = root.scrollHeight
        if (
          lastSize.current.view !== 0 &&
          Math.abs(view - lastSize.current.view) < SIZE_EPS &&
          Math.abs(total - lastSize.current.total) < SIZE_EPS
        ) {
          return
        }
        layout()
      })
    }

    const headerRo = new ResizeObserver((entries) => {
      const entry = entries[0]
      const nextH = entry
        ? Math.round(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height)
        : measureHeaderHeight()
      if (nextH !== headerH.current) {
        layout(nextH)
      }
    })

    const headerEl = document.querySelector('.site-header')
    if (headerEl) headerRo.observe(headerEl)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    const ro = new ResizeObserver(onResize)
    ro.observe(document.documentElement)
    ro.observe(document.body)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
      headerRo.disconnect()
      window.cancelAnimationFrame(raf.current)
      window.cancelAnimationFrame(resizeRaf.current)
      window.clearTimeout(hideTimer.current)
      stopDrag()
    }
  }, [pathname, applyThumb, stopDrag])

  useEffect(() => {
    if (!needed) {
      lastApplied.current = { top: -1, height: -1 }
      stopDrag()
      return
    }
    const root = document.documentElement
    const view = root.clientHeight
    const total = root.scrollHeight
    const track = Math.max(0, view - headerH.current - EDGE * 2)
    const ratio = total > 0 ? view / total : 1
    const thumbHeight = Math.max(MIN_THUMB, Math.round(track * ratio))
    const maxTop = Math.max(0, track - thumbHeight)
    const maxScroll = Math.max(1, total - view)
    const thumbTop =
      EDGE + Math.round((root.scrollTop / maxScroll) * maxTop)
    metrics.current.view = view
    metrics.current.total = total
    metrics.current.track = track
    metrics.current.thumbHeight = thumbHeight
    metrics.current.thumbTop = thumbTop
    lastApplied.current = { top: -1, height: -1 }
    applyThumb(thumbTop, thumbHeight)

    return () => {
      stopDrag()
    }
  }, [needed, applyThumb, stopDrag])

  if (!needed) return null

  function startDrag(e: React.PointerEvent<HTMLButtonElement>) {
    e.preventDefault()
    stopDrag()

    const root = document.documentElement
    drag.current = {
      startY: e.clientY,
      startTop: metrics.current.thumbTop,
    }
    document.body.classList.add('is-overlay-dragging')
    activeRef.current = true
    railRef.current?.classList.add('overlay-scrollbar--active')
    window.clearTimeout(hideTimer.current)
    e.currentTarget.setPointerCapture(e.pointerId)

    function applyDrag(clientY: number) {
      if (!drag.current) return
      const { view, total, thumbHeight, track } = metrics.current
      const maxTop = Math.max(0, track - thumbHeight)
      const nextTop = Math.min(
        EDGE + maxTop,
        Math.max(
          EDGE,
          drag.current.startTop + (clientY - drag.current.startY),
        ),
      )
      metrics.current.thumbTop = nextTop
      applyThumb(nextTop, thumbHeight)
      const maxScroll = total - view
      root.scrollTop =
        maxTop === 0 ? 0 : ((nextTop - EDGE) / maxTop) * maxScroll
    }

    function onMove(ev: PointerEvent) {
      if (!drag.current) return
      pendingDragY.current = ev.clientY
      if (moveRaf.current) return
      moveRaf.current = window.requestAnimationFrame(() => {
        moveRaf.current = 0
        applyDrag(pendingDragY.current)
      })
    }

    function onUp() {
      stopDrag()
      window.clearTimeout(hideTimer.current)
      hideTimer.current = window.setTimeout(() => {
        if (!hovering.current) {
          activeRef.current = false
          railRef.current?.classList.remove('overlay-scrollbar--active')
        }
      }, HIDE_DELAY_MS)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    dragCleanup.current = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }

  return (
    <div
      ref={railRef}
      className="overlay-scrollbar"
      aria-hidden="true"
      onPointerEnter={() => {
        hovering.current = true
        activeRef.current = true
        railRef.current?.classList.add('overlay-scrollbar--active')
        window.clearTimeout(hideTimer.current)
      }}
      onPointerLeave={() => {
        hovering.current = false
        if (drag.current) return
        window.clearTimeout(hideTimer.current)
        hideTimer.current = window.setTimeout(() => {
          activeRef.current = false
          railRef.current?.classList.remove('overlay-scrollbar--active')
        }, HIDE_DELAY_MS)
      }}
    >
      <button
        ref={thumbRef}
        type="button"
        className="overlay-scrollbar__thumb"
        tabIndex={-1}
        onPointerDown={startDrag}
      />
    </div>
  )
}
