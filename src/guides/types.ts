/** Position is measured in steps. Integer positions are the observed states. */
export interface GuidedLesson {
  steps: { title: string; text: string }[]
  frame(position: number): { svg: string; reading: string }
}
