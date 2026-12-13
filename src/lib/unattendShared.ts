import type { Edition } from './types.ts'

export const EDITION_NAME: Record<Edition, string> = {
  Pro: 'Windows 11 Pro',
  Home: 'Windows 11 Home',
  Enterprise: 'Windows 11 Enterprise',
}

export const GENERIC_PRODUCT_KEYS: Record<Edition, string> = {
  Pro: 'VK7JG-NPHTM-C97JM-9MPGT-3V66T',
  Home: 'YTMG3-N6DKC-DKB77-7M9GH-8HVX7',
  Enterprise: 'XGVPP-NMH47-7TTHJ-W3FW7-8HV2C',
}

export const GENERIC_KEY_TO_EDITION: Record<string, Edition> = Object.fromEntries(
  (Object.entries(GENERIC_PRODUCT_KEYS) as Array<[Edition, string]>).map(
    ([edition, key]) => [key, edition],
  ),
)

export function utf16LeToBase64(text: string): string {
  const bytes = new Uint8Array(text.length * 2)
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    bytes[i * 2] = code & 0xff
    bytes[i * 2 + 1] = (code >> 8) & 0xff
  }
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64')
  }
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!)
  }
  return btoa(binary)
}
