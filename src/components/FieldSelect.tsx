'use client'

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'

export type FieldSelectOption = { value: string; label: string }

type Props = {
  value: string
  options: FieldSelectOption[]
  onChange: (value: string) => void
  'aria-label'?: string
}

type MenuBox = {
  top?: number
  bottom?: number
  left: number
  width: number
  maxHeight: number
}

export function FieldSelect({
  value,
  options,
  onChange,
  'aria-label': ariaLabel,
}: Props) {
  const [open, setOpen] = useState(false)
  const [box, setBox] = useState<MenuBox | null>(null)
  const [mounted, setMounted] = useState(false)
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLUListElement>(null)
  const selected = options.find((o) => o.value === value) ?? options[0]

  useEffect(() => {
    setMounted(true)
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      setBox(null)
      return
    }

    function place() {
      const trigger = triggerRef.current
      if (!trigger) return
      const r = trigger.getBoundingClientRect()
      const gap = 4
      const margin = 8
      const spaceBelow = window.innerHeight - r.bottom - gap - margin
      const spaceAbove = r.top - gap - margin
      const estimatedH = Math.min(options.length * 48 + 16, 320)
      const openAbove = spaceBelow < estimatedH && spaceAbove > spaceBelow
      setBox(
        openAbove
          ? {
              bottom: Math.round(window.innerHeight - r.top + gap),
              left: Math.round(r.left),
              width: Math.round(r.width),
              maxHeight: Math.max(120, Math.floor(spaceAbove)),
            }
          : {
              top: Math.round(r.bottom + gap),
              left: Math.round(r.left),
              width: Math.round(r.width),
              maxHeight: Math.max(120, Math.floor(spaceBelow)),
            },
      )
    }

    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open, options.length])

  useEffect(() => {
    if (!open) return

    function onDoc(e: MouseEvent) {
      const t = e.target as Node
      if (rootRef.current?.contains(t) || menuRef.current?.contains(t)) return
      setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
        return
      }
      if (!menuRef.current) return
      const buttons = Array.from(
        menuRef.current.querySelectorAll<HTMLButtonElement>('button[role="option"]'),
      )
      if (!buttons.length) return
      const currentIdx = buttons.indexOf(
        document.activeElement as HTMLButtonElement,
      )
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const next = currentIdx < 0 ? 0 : (currentIdx + 1) % buttons.length
        buttons[next]?.focus()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        const next =
          currentIdx <= 0 ? buttons.length - 1 : currentIdx - 1
        buttons[next]?.focus()
      } else if (e.key === 'Home') {
        e.preventDefault()
        buttons[0]?.focus()
      } else if (e.key === 'End') {
        e.preventDefault()
        buttons[buttons.length - 1]?.focus()
      }
    }
    function onScroll(e: Event) {
      if (
        e.target instanceof Node &&
        menuRef.current?.contains(e.target)
      ) {
        return
      }
      setOpen(false)
    }

    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const menu =
    open && box && mounted
      ? createPortal(
          <ul
            ref={menuRef}
            id={menuId}
            className="select__menu select__menu--portal"
            role="listbox"
            style={{
              top: box.top,
              bottom: box.bottom,
              left: box.left,
              width: box.width,
              maxHeight: box.maxHeight,
              overflowY: 'auto',
            }}
          >
            {options.map((opt) => {
              const active = opt.value === value
              return (
                <li key={opt.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={active ? 'is-active' : undefined}
                    onClick={() => {
                      onChange(opt.value)
                      setOpen(false)
                      triggerRef.current?.focus()
                    }}
                  >
                    {opt.label}
                  </button>
                </li>
              )
            })}
          </ul>,
          document.body,
        )
      : null

  return (
    <div className={`select${open ? ' select--open' : ''}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="select__trigger"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="select__value">{selected?.label}</span>
        <ChevronDown className="select__chev" strokeWidth={2.25} aria-hidden />
      </button>
      {menu}
    </div>
  )
}
