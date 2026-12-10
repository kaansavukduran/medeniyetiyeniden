/** Position is measured in steps. Integer positions are the observed states. */
export interface GuidedLesson {
  steps: { title: string; text: string }[]
  /** The measurement line under the 3D scene at this position. */
  reading(position: number): string
}
