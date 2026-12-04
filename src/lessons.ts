import type { Card, Source } from './content.ts'

export function card(materials: string, steps: string[], measure: string, troubleshoot: string, stop: string): Card {
  return { materials, steps, measure, troubleshoot, stop }
}

export function note(text: string, label: string, url: string): { text: string; source: Source } {
  return { text, source: { label, url } }
}
