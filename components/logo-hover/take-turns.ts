import { loadThree } from "./motions-3d"
import type { CreateMotion, Motion } from "./types"

/**
 * Plays a different motion each time, in order. The next one is up only once the logo has
 * fully settled, so coming back while it still moves picks the same one up again.
 */
export function takeTurns(creates: CreateMotion[]): CreateMotion {
  // Kept here, so the order carries on when the header is mounted again.
  let turn = 0

  return (parts, pointer) => {
    const made: Motion[] = []
    const current = () => (made[turn] ??= creates[turn](parts, pointer))
    const next = () => { turn = (turn + 1) % creates.length }
    let settled = true

    return {
      enter() {
        // Fetched on the first hover, in time for its turn, and never on page load.
        loadThree().catch(() => {})
        // A 3D motion that isn't loaded, or can't run here, gives up its turn.
        for (let i = 0; settled && i < creates.length && current().ready?.() === false; i++) next()
        settled = false
        current().enter()
      },
      leave() { current().leave() },
      step(dt) { current().step(dt) },
      draw() { current().draw() },
      resting() {
        if (!current().resting()) return false
        settled = true
        next()
        // Built now, while nothing moves, so the next hover starts without a hitch.
        current()
        return true
      },
      dispose() { for (const motion of made) motion?.dispose?.() },
    }
  }
}
