import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function blankToNull(value) {
  const text = value?.trim() ?? ''
  return text === '' ? null : text
}
