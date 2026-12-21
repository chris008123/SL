import { buildShape } from './shapes'

/**
 * Builds Home's particle shapes off the main thread, so the page stays smooth while the hero plays.
 * Receives { count, indices }; answers once per shape, in order, handing the arrays over without copying.
 */
self.onmessage = ({ data: { count, indices } }) => {
  for (const index of indices) {
    const { pos, grp } = buildShape(index, count)
    self.postMessage({ index, count, pos, grp }, [pos.buffer, grp.buffer])
  }
}
