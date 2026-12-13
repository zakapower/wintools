'use client'

import { useEffect, useState, type InputHTMLAttributes } from 'react'

type TextProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'onBlur' | 'type'
> & {
  value: string
  onCommit: (value: string) => void
  type?: 'text' | 'password'
}

/** Keeps typing local; commits into form config on blur or Enter. */
export function DeferredTextInput({
  value,
  onCommit,
  type = 'text',
  onKeyDown,
  ...rest
}: TextProps) {
  const [draft, setDraft] = useState<string | null>(null)

  useEffect(() => {
    setDraft(null)
  }, [value])

  function commit() {
    if (draft === null) return
    const next = draft
    setDraft(null)
    if (next !== value) {
      onCommit(next)
    }
  }

  return (
    <input
      {...rest}
      type={type}
      value={draft ?? value}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          commit()
          ;(e.target as HTMLInputElement).blur()
        }
        onKeyDown?.(e)
      }}
    />
  )
}
