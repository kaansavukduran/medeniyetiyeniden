import type { Card, Challenge, Control, Source } from './content.ts'

export function card(materials: string, steps: string[], measure: string, troubleshoot: string, stop: string): Card {
  return { materials, steps, measure, troubleshoot, stop }
}

export function choose(prompt: string, correctIndex: number, options: [string, string][]): Challenge {
  return { kind: 'choice', prompt, options: options.map(([text, feedback], index) => ({ text, feedback, correct: index === correctIndex })) }
}

export function order(prompt: string, items: string[], feedback: string, hint: string): Challenge {
  return { kind: 'order', prompt, items, feedback, hint }
}

export function calculate(prompt: string, answer: number, unit: string, feedback: string, hint: string): Challenge {
  return { kind: 'number', prompt, answer, unit, feedback, hint }
}

export function note(text: string, label: string, url: string): { text: string; source: Source } {
  return { text, source: { label, url } }
}

export function model(model: 'alignment' | 'focus', prompt: string, controls: Control[], feedback: string, hint: string): Challenge {
  return { kind: 'model', model, prompt, controls, feedback, hint }
}
